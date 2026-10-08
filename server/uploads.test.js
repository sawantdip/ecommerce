import {test} from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import helmet from 'helmet';
import sharp from 'sharp';
import {createPhotoHandlers, encodePhoto, imageUpload} from './uploads.js';
import {Photo} from './photo-model.js';
import {validImageReference} from './image-reference.js';

const response = () => ({
  status(n) {this.code = n; return this;},
  json(body) {this.body = body; return this;},
  sendStatus(n) {this.code = n; return this;}
});
const png = () => sharp({create: {width: 10, height: 10, channels: 3, background: '#eeeeee'}}).png().toBuffer();
function memoryPhotos() {
  const rows = new Map();
  return {
    rows,
    async insertMany(documents) {for (const document of documents) rows.set(document._id, document);},
    async findById(id) {return rows.get(id);},
    async deleteMany(filter) {for (const id of filter._id.$in) rows.delete(id);}
  };
}

test('photo encoding resizes genuine images and rejects disguised non-images', async () => {
  const jpeg = await sharp({create: {width: 2200, height: 10, channels: 3, background: '#ffffff'}}).jpeg().toBuffer();
  const metadata = await sharp(await encodePhoto(jpeg)).metadata();
  assert.equal(metadata.format, 'webp');
  assert.equal(metadata.width, 2000);
  await assert.rejects(() => encodePhoto(Buffer.from('<script>alert(1)</script>')));
});

test('photo model stores binary bytes without including them in products', async () => {
  const data = await encodePhoto(await png());
  const document = new Photo({_id: 'c6beff36-3f89-4c36-a3cc-3eec8dad0ea5.webp', data});
  await document.validate();
  assert.equal(document.contentType, 'image/webp');
  assert.ok(Buffer.isBuffer(document.data));
  assert.deepEqual(Buffer.from(document.data), data);
});

test('MongoDB photos can be read through a new handler and another frontend origin', async t => {
  const photos = memoryPhotos();
  const upload = createPhotoHandlers({photos, isReady: () => true});
  const app = express();
  app.use(helmet());
  app.post('/upload', imageUpload, upload.savePhotos);
  // A fresh handler shares only the database, not process-local files/state.
  app.get('/uploads/:name', createPhotoHandlers({photos, isReady: () => true}).servePhoto);
  app.use((error, req, res, next) => res.status(400).json({message: error.message}));
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => new Promise(resolve => {server.close(resolve); server.closeAllConnections();}));
  const base = 'http://127.0.0.1:' + server.address().port;
  const form = new FormData();
  form.append('images', new Blob([await png()], {type: 'image/png'}), 'shoe.png');
  const uploaded = await fetch(base + '/upload', {method: 'POST', body: form});
  assert.equal(uploaded.status, 201);
  const {images} = await uploaded.json();
  assert.equal(validImageReference(images[0]), true);
  assert.equal(photos.rows.size, 1);
  const image = await fetch(base + images[0], {headers: {Origin: 'https://store.onrender.com'}});
  assert.equal(image.status, 200);
  assert.equal(image.headers.get('content-type'), 'image/webp');
  assert.equal(image.headers.get('cross-origin-resource-policy'), 'cross-origin');
  assert.equal(image.headers.get('x-content-type-options'), 'nosniff');
  assert.match(image.headers.get('cache-control'), /immutable/);
  const bytes = Buffer.from(await image.arrayBuffer());
  assert.equal((await sharp(bytes).metadata()).format, 'webp');
  assert.deepEqual(bytes, [...photos.rows.values()][0].data);
  assert.equal((await fetch(base + '/uploads/00000000-0000-0000-0000-000000000000.webp')).status, 404);
  assert.equal((await fetch(base + '/uploads/fake.svg')).status, 404);
  const badForm = new FormData();
  badForm.append('images', new Blob(['<svg/>'], {type: 'image/svg+xml'}), 'fake.svg');
  assert.equal((await fetch(base + '/upload', {method: 'POST', body: badForm})).status, 400);
});

test('an invalid batch never persists its valid first image', async () => {
  const photos = memoryPhotos();
  const {savePhotos} = createPhotoHandlers({photos, isReady: () => true});
  const res = response();
  await savePhotos({files: [{buffer: await png()}, {buffer: Buffer.from('not an image')}]}, res);
  assert.equal(res.code, 400);
  assert.equal(photos.rows.size, 0);
  assert.equal(res.body.images, undefined);
  for (const url of ['/uploads/../.env', '/uploads/fake.svg', 'javascript:alert(1)', 'data:image/svg+xml,test']) {
    assert.equal(validImageReference(url), false);
  }
});

test('partial database writes are cleaned up without deleting existing photos', async () => {
  const photos = memoryPhotos();
  photos.rows.set('existing', {data: Buffer.from('old photo')});
  photos.insertMany = async documents => {photos.rows.set(documents[0]._id, documents[0]); throw Error('Database error');};
  const res = response();
  await createPhotoHandlers({photos, isReady: () => true}).savePhotos({files: [{buffer: await png()}]}, res);
  assert.equal(res.code, 503);
  assert.deepEqual([...photos.rows.keys()], ['existing']);
  assert.equal(res.body.images, undefined);
});

test('unavailable MongoDB returns 503 for uploads and image reads', async () => {
  const photos = memoryPhotos();
  const handlers = createPhotoHandlers({photos, isReady: () => false});
  const res = response();
  await handlers.savePhotos({files: [{buffer: await png()}]}, res);
  assert.equal(res.code, 503);
  assert.equal(photos.rows.size, 0);
  await handlers.servePhoto({params: {name: 'c6beff36-3f89-4c36-a3cc-3eec8dad0ea5.webp'}}, res);
  assert.equal(res.code, 503);
});


test('old local photos migrate with the same URLs and retries never overwrite stored bytes', async () => {
  const {mkdtemp, writeFile, unlink, rmdir} = await import('node:fs/promises');
  const {tmpdir} = await import('node:os');
  const path = await import('node:path');
  const {migrateLocalPhotos} = await import('./photo-migration.js');
  const directory = await mkdtemp(path.join(tmpdir(), 'stride-photo-migration-'));
  const name = 'c6beff36-3f89-4c36-a3cc-3eec8dad0ea5.webp';
  const file = path.join(directory, name);
  const rows = new Map();
  const photos = {
    async exists({_id}) {return rows.has(_id);},
    async updateOne({_id}, update) {
      if (rows.has(_id)) return {upsertedCount: 0};
      rows.set(_id, update.$setOnInsert);
      return {upsertedCount: 1};
    }
  };
  try {
    await writeFile(file, await encodePhoto(await png()));
    assert.deepEqual(await migrateLocalPhotos(directory, photos), {imported: 1, existing: 0});
    const saved = rows.get(name).data;
    assert.equal((await sharp(saved).metadata()).format, 'webp');
    assert.equal(validImageReference('/uploads/' + name), true);
    // Existing DB images stay intact even if a local file changes or is invalid.
    await writeFile(file, 'changed local file');
    assert.deepEqual(await migrateLocalPhotos(directory, photos), {imported: 0, existing: 1});
    assert.deepEqual(rows.get(name).data, saved);
  } finally {
    await unlink(file);
    await rmdir(directory);
  }
});
