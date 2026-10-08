import dotenv from 'dotenv';
import mongoose from 'mongoose';
import {fileURLToPath} from 'node:url';
import {Photo} from '../photo-model.js';
import {migrateLocalPhotos} from '../photo-migration.js';

dotenv.config({path: fileURLToPath(new URL('../.env', import.meta.url))});
try {
  if (!process.env.MONGODB_URI) throw Error('Set MONGODB_URI in server/.env before importing photos.');
  await mongoose.connect(process.env.MONGODB_URI);
  const result = await migrateLocalPhotos(fileURLToPath(new URL('../../uploads/', import.meta.url)), Photo);
  console.log('Photos imported: ' + result.imported + '; already stored: ' + result.existing + '. Local files were preserved.');
} catch (error) {
  console.error('Photo migration failed: ' + error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
