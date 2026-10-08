import crypto from 'node:crypto';

export function signatureMatches(input, signature, secret) {
  if (!secret || typeof signature !== 'string' || !/^[a-f0-9]{64}$/i.test(signature)) return false;
  const expected = crypto.createHmac('sha256', secret).update(input).digest();
  return crypto.timingSafeEqual(expected, Buffer.from(signature, 'hex'));
}

export function capturedPaymentMatches(payment, order) {
  return payment?.status === 'captured' && payment.currency === 'INR' &&
    payment.amount === order.total && payment.order_id === order.razorpayOrderId;
}
