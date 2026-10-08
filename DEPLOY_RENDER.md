# GitHub and free Render deployment

## GitHub

Local environment files, credentials, node_modules, build output and old uploaded files are excluded from Git. Commit only the .env.example templates. GitHub Actions runs the frontend and server regression tests and the client build.

Create an empty GitHub repository (without a README), then from the project root:

```sh
git remote add origin https://github.com/YOUR_USER/YOUR_REPO.git
git push -u origin main
```

## Render: Free Web Service + Static Site

Use the same repository and main branch for both services. Leave Root Directory blank because this project uses npm workspaces. You can configure them manually below or use New > Blueprint with render.yaml. There is no paid service or persistent disk in this Blueprint.

### 1. Backend Web Service

- Runtime: Node; instance type: Free.
- Build command: npm ci --omit=dev
- Start command: npm start --workspace server
- Health check: /api/health
- Environment: NODE_ENV=production and SERVE_CLIENT=false.
- MONGODB_URI: your existing MongoDB Atlas URI with replica-set transaction support. Add Render's outbound IP ranges to Atlas Network Access.
- CLIENT_ORIGIN: the exact frontend HTTPS origin. Update it after Render assigns the frontend URL, then redeploy the backend.
- FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY: private Firebase Admin credentials. The private key can contain escaped \n line breaks.
- ADMIN_FIREBASE_UID: your verified owner's Firebase UID.
- RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET: private payment configuration; use test keys first.

Keep database, Firebase Admin and payment secrets on the backend only. Render supplies PORT. Do not add UPLOAD_DIR or a disk: photo bytes are stored in the MongoDB photos collection, separately from catalog records.

### 2. Frontend Static Site

- Build command: npm ci --include=dev && npm run build
- Publish directory: client/dist
- VITE_API_URL: the actual backend HTTPS origin, without /api or any other path (example format: https://YOUR-BACKEND.onrender.com).
- VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_APP_ID: your public Firebase Web configuration.
- Redirects/Rewrites: source /*, destination /index.html, action Rewrite.

The frontend sends API calls and /uploads/ image requests to VITE_API_URL. Changing any VITE_ variable requires a new frontend build/deploy. If the Blueprint asks for URLs before they exist, use the manual service setup above; do not guess assigned Render hostnames.

### 3. Firebase and payments

Add the frontend Render hostname to Firebase Authentication > Settings > Authorized domains. Configure Razorpay's webhook URL as https://YOUR-BACKEND/api/payments/webhook with the matching signing secret; enable payment.captured and refund.processed.

Use your existing database to retain products, users and orders; no reseeding is needed. For a fresh demo database, npm run seed inserts sample shoes. Set the owner's admin claim using npm run admin --workspace server -- owner@example.com from a trusted local terminal configured with backend credentials. Free Render web services do not provide shell access.

## Existing photo migration

New admin uploads automatically persist in MongoDB. Existing product/order image paths remain /uploads/UUID.webp.

If the local uploads/ folder contains older photos, configure server/.env with the same MongoDB URI you will use on Render, then run locally **before deployment**:

```sh
npm run photos:migrate
```

This imports genuine generated WebP files into MongoDB with the same names, skips already-stored images and preserves local files. It can safely be rerun after an interruption. Product and order references do not change. Keep database backups. Removing a photo from a product gallery does not delete photos used by older orders.

## Free-plan behavior and checks

Render's free backend sleeps after inactivity, so the next API/image request can take longer. Restarting or redeploying the backend no longer deletes photos because they live in MongoDB. Photos consume your MongoDB storage allowance.

Verify /api/health, frontend API/CORS, page refreshes, Firebase login/admin access, photo upload and retrieval after restart, MongoDB transactions and test-mode payment/refund flows before real orders.

Official references: https://render.com/docs/blueprint-spec, https://render.com/docs/free and https://render.com/docs/redirects-rewrites
