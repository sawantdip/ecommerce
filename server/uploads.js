import multer from 'multer';
import sharp from 'sharp';
import mongoose from 'mongoose';
import {randomUUID} from 'node:crypto';
import {Photo} from './photo-model.js';

export const photoNamePattern = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.webp$/;
export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {files: 8, fileSize: 5 * 1024 * 1024, fields: 0},
  fileFilter: (req, file, cb) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      return cb(Error('Choose JPG, PNG or WebP photos only.'));
    }
    cb(null, true);
  }
}).array('images', 8);

export async function encodePhoto(buffer) {
  const source = sharp(buffer, {limitInputPixels: 25000000, failOn: 'error'});
  const metadata = await source.metadata();
  if (!['jpeg', 'png', 'webp'].includes(metadata.format) || metadata.pages > 1) {
    throw Error('Upload a still JPG, PNG or WebP image.');
  }
  return source.rotate().resize({width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true})
    .webp({quality: 85}).toBuffer();
}

export function createPhotoHandlers({photos = Photo, isReady = () => mongoose.connection.readyState === 1} = {}) {
  async function savePhotos(req, res) {
    if (!isReady()) return res.status(503).json({message: 'Photo storage is unavailable. Connect MongoDB and try again.'});
    if (!req.files?.length) return res.status(400).json({message: 'Select at least one shoe photo.'});
    const documents = [];
    try {
      // Decode the entire batch before writing any records.
      for (const file of req.files) {
        documents.push({_id: randomUUID() + '.webp', data: await encodePhoto(file.buffer), contentType: 'image/webp'});
      }
    } catch {
      return res.status(400).json({message: 'Use valid JPG, PNG or WebP images up to 5 MB each.'});
    }
    try {
      await photos.insertMany(documents);
      return res.status(201).json({images: documents.map(photo => '/uploads/' + photo._id)});
    } catch {
      // An ordered batch can partially succeed; remove only this request's generated IDs.
      await photos.deleteMany({_id: {$in: documents.map(photo => photo._id)}}).catch(() => {});
      return res.status(503).json({message: 'Unable to save photos. Please try again.'});
    }
  }

  async function servePhoto(req, res) {
    if (!photoNamePattern.test(req.params.name)) return res.sendStatus(404);
    if (!isReady()) return res.sendStatus(503);
    try {
      const photo = await photos.findById(req.params.name);
      if (!photo) return res.sendStatus(404);
      res.set({
        'Content-Type': 'image/webp',
        'X-Content-Type-Options': 'nosniff',
        'Cross-Origin-Resource-Policy': 'cross-origin',
        'Cache-Control': 'public, max-age=31536000, immutable'
      });
      return res.send(Buffer.from(photo.data));
    } catch {
      return res.sendStatus(503);
    }
  }
  return {savePhotos, servePhoto};
}

export const {savePhotos, servePhoto} = createPhotoHandlers();
