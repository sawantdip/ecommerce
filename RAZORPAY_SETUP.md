# Razorpay setup

The checkout, server order creation, captured-payment verification, signed webhooks and admin refunds are implemented. Real account credentials and MongoDB are needed to activate them.

## 1. Local configuration

Open `server/.env` in your editor. Never commit or share it. Start with test keys from your Razorpay dashboard and set:

```dotenv
MONGODB_URI=your-mongodb-atlas-connection-string
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
RAZORPAY_WEBHOOK_SECRET=your_separate_webhook_secret
```

MongoDB must support transactions (Atlas or a replica set). Customer authentication uses Firebase. Follow FIREBASE_SETUP.md and keep server credentials private. Run `npm.cmd run seed`, then restart with `npm.cmd run dev`. Open http://localhost:5173, create an account and add products to the bag. Select **UPI / Card / Netbanking** in checkout to open Razorpay.

## 2. Webhook configuration

Set a publicly reachable HTTPS endpoint in Razorpay:

```text
https://your-api-domain/api/payments/webhook
```

Set its secret to the same value as `RAZORPAY_WEBHOOK_SECRET`, and subscribe to `payment.captured` and `refund.processed`. Localhost is not publicly reachable; a deployed backend or your own HTTPS tunnel is needed for webhook testing. Configure automatic payment capture in the dashboard.

The server verifies the signature against the raw request body. Wrong signatures are rejected. Captured events only confirm matching INR amounts and stored gateway order IDs. Refund events only update the recorded provider refund ID. Secret keys are never sent to the browser.

## 3. Test before accepting real money

- Successful checkout: verify the order becomes Paid in My orders.
- Failed or dismissed checkout: it must not become Paid; the pending order remains visible.
- Closing the browser after payment: the captured webhook should update the order.
- Invalid webhook signature: endpoint must return HTTP 400.
- Return flow: approve, arrange pickup, receive the item, mark Refund pending, issue refund, then check provider status/webhook.
- Gateway refund errors move to Refund review required. Check the Razorpay dashboard before taking another action to avoid duplicate refunds.

Use Razorpay's official test payment details, not real card data, in Test Mode. Switch to live keys only after testing and completing Razorpay's account activation requirements. Actual payments/refunds have not been tested without your credentials.

## References

- https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/
- https://razorpay.com/docs/webhooks/validate-test/
