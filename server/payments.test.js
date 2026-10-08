import {test} from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {signatureMatches, capturedPaymentMatches} from './payments.js';

test('payment signatures bind payment ID to the stored server order ID', () => {
  const secret = 'test-only-secret';
  const signature = crypto.createHmac('sha256', secret).update('order_original|pay_123').digest('hex');
  assert.equal(signatureMatches('order_original|pay_123', signature, secret), true);
  assert.equal(signatureMatches('order_other|pay_123', signature, secret), false);
  assert.equal(signatureMatches('order_original|pay_other', signature, secret), false);
});

test('webhook verification preserves exact raw bytes and rejects malformed signatures', () => {
  const body = Buffer.from('{ "event": "payment.captured" }');
  const secret = 'test-only-secret';
  const signature = crypto.createHmac('sha256', secret).update(body).digest('hex');
  assert.equal(signatureMatches(body, signature, secret), true);
  assert.equal(signatureMatches(Buffer.from('{"event":"payment.captured"}'), signature, secret), false);
  for (const value of [undefined, '', 'x'.repeat(64), 'é'.repeat(64), signature.slice(1)]) {
    assert.equal(signatureMatches(body, value, secret), false);
  }
});

test('only captured INR payments with matching amount and order are accepted', () => {
  const order = {total: 89900, razorpayOrderId: 'order_original'};
  const payment = {status:'captured',currency:'INR',amount:89900,order_id:'order_original'};
  assert.equal(capturedPaymentMatches(payment, order), true);
  for (const change of [{status:'authorized'},{currency:'USD'},{amount:1},{order_id:'order_other'}]) {
    assert.equal(capturedPaymentMatches({...payment,...change}, order), false);
  }
});
