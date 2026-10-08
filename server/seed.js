import dotenv from 'dotenv';
import {fileURLToPath} from 'node:url';
dotenv.config({path:fileURLToPath(new URL('./.env',import.meta.url))});
import mongoose from 'mongoose';

import {Product} from './models.js';
import {catalog} from './catalog.js';
await mongoose.connect(process.env.MONGODB_URI);
if (!await Product.countDocuments({category:{$in:['Sneakers','Running','Casual','Formal','Sandals']}})) await Product.insertMany(catalog.map(({id,...p})=>p));
console.log('Shoe catalog seeded when database is empty. Firebase admin access is configured separately.');
await mongoose.disconnect();
