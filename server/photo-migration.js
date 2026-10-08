import {readdir, readFile} from 'node:fs/promises';
import path from 'node:path';
import {encodePhoto, photoNamePattern} from './uploads.js';

export async function migrateLocalPhotos(directory, photos) {
  let entries;
  try {entries = await readdir(directory, {withFileTypes: true});}
  catch (error) {if (error.code === 'ENOENT') return {imported: 0, existing: 0}; throw error;}
  const counts = {imported: 0, existing: 0};
  for (const entry of entries) {
    if (!entry.isFile() || !photoNamePattern.test(entry.name)) continue;
    if (await photos.exists({_id: entry.name})) {counts.existing++; continue;}
    const data = await encodePhoto(await readFile(path.join(directory, entry.name)));
    const result = await photos.updateOne({_id: entry.name}, {
      $setOnInsert: {data, contentType: 'image/webp'}
    }, {upsert: true});
    if (result.upsertedCount) counts.imported++;
    else counts.existing++;
  }
  return counts;
}
