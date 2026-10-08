# GitHub and Render deployment

## GitHub

This repository excludes local environment files, credentials, node_modules, build output and uploaded photos. Commit client/.env.example and server/.env.example only. GitHub Actions runs the server tests and client build on pushes and pull requests.

Create an empty GitHub repository (without a README), then from the project root:

```sh
git remote add origin https://github.com/YOUR_USER/YOUR_REPO.git
git push -u origin main
```

## Render

Connect the GitHub repository using New > Blueprint. Render reads render.yaml. Review the service before creating it: this Blueprint selects a paid Starter service and a 1 GB persistent disk so device photo uploads survive redeploys. No service is created by committing this file.

The single Express service serves both /api and the built React client. Leave the root directory empty. Build: npm ci --include=dev && npm run build. Start: npm start. Health check: /api/health. Render supplies PORT.

Set the prompted environment values in Render, never in GitHub:

- MONGODB_URI: MongoDB Atlas connection URI with replica-set transaction support. Grant the Render service network access in Atlas.
- CLIENT_ORIGIN: the exact HTTPS storefront URL (update it after Render assigns the URL).
- FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY: server Firebase Admin credentials. The private key can contain escaped \n line breaks.
- ADMIN_FIREBASE_UID: the verified owner's Firebase UID.
- VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_APP_ID: public Firebase web configuration, available at build time. Changes require a rebuild.
- RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET: payment configuration. Use test keys first.

UPLOAD_DIR is configured as /var/data/uploads and backed by the persistent disk. Existing local uploads are excluded from GitHub: copy them separately to that disk before using products that refer to those photos. Keep backups.

Add the Render hostname to Firebase Authentication > Settings > Authorized domains. Configure the Razorpay webhook URL as https://YOUR_HOST/api/payments/webhook with the matching signing secret; enable payment.captured and refund.processed.

After setting MongoDB credentials, run npm run seed once to load sample shoes, if desired. Set the owner's admin claim using npm run admin --workspace server -- owner@example.com with the server credentials configured in a trusted terminal. Do not expose that command in the storefront.

Verify /api/health, storefront refreshes, login, admin access, photo upload persistence, MongoDB transactions and test-mode payments/refunds before accepting real orders.

Official references: https://render.com/docs/blueprint-spec and https://render.com/docs/disks
