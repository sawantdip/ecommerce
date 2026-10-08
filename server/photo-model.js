import mongoose from 'mongoose';

// Keep photo bytes outside products/orders so catalog responses stay small.
const photoSchema = new mongoose.Schema({
  _id: {type: String, required: true},
  data: {type: Buffer, required: true},
  contentType: {type: String, enum: ['image/webp'], default: 'image/webp'}
}, {timestamps: true, bufferCommands: false});

export const Photo = mongoose.model('Photo', photoSchema);
