import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeApiOrigin, apiUrl, assetUrl} from './api-origin.js';
import {picture} from './store.js';

test('split hosting routes API requests and uploaded photos to the backend', () => {
  const origin = normalizeApiOrigin(' https://stride-api.onrender.com/// ');
  assert.equal(origin, 'https://stride-api.onrender.com');
  assert.equal(apiUrl('/products', origin), origin + '/api/products');
  assert.equal(assetUrl('/uploads/shoe.webp', origin), origin + '/uploads/shoe.webp');
  assert.equal(assetUrl('https://images.example.com/shoe.webp', origin), 'https://images.example.com/shoe.webp');
});

test('local development keeps relative proxy paths and sample images', () => {
  assert.equal(normalizeApiOrigin(''), '');
  assert.equal(apiUrl('/products', ''), '/api/products');
  assert.equal(assetUrl('/uploads/shoe.webp', ''), '/uploads/shoe.webp');
  assert.equal(picture({image: '/uploads/shoe.webp'}), '/uploads/shoe.webp');
  assert.equal(picture({image: 'https://images.example.com/shoe.webp'}), 'https://images.example.com/shoe.webp');
  assert.match(picture({image: 'photo-example'}), /^https:\/\/images\.unsplash\.com\/photo-example/);
});

test('backend origin rejects /api suffixes, credentials and unsafe protocols', () => {
  for (const value of ['https://api.example.com/api', 'https://user:password@api.example.com', 'javascript:alert(1)', 'https://api.example.com?key=secret', 'https://api.example.com#fragment']) {
    assert.throws(() => normalizeApiOrigin(value));
  }
});
