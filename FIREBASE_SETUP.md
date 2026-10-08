# STRIDE Firebase authentication

The React client uses Firebase Authentication for email/password registration, sign-in, Google sign-in, password reset and session persistence. Express validates Firebase ID tokens using the Admin SDK with revocation checking. MongoDB stores the shoe catalog, size stock, user profiles, orders and returns; it never stores customer passwords.

## Client configuration

Create a Firebase project and register a Web app. In Authentication, enable **Email/Password** and **Google**. Add `localhost` and your deployed storefront domain to Authentication's authorized domains.

Copy the Web app configuration into `client/.env`:

```dotenv
VITE_FIREBASE_API_KEY=your-web-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_APP_ID=your-web-app-id
```

These are public client configuration values. Never put service account credentials or Razorpay secrets in a `VITE_` variable. Restart Vite after changes.

## Backend configuration

Create a Firebase Admin service account credential for the same project. Add its fields to `server/.env`, or use application default credentials with `FIREBASE_PROJECT_ID` set:

```dotenv
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-...@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_KEY_CONTENT\n-----END PRIVATE KEY-----\n"
```

Keep this file private. Add your MongoDB Atlas URI and Razorpay configuration in the same backend environment. Restart the backend. `npm.cmd run seed` inserts the shoe catalog if no shoe-category products exist; it preserves existing products/orders.

## Admin account

Create your owner account through the storefront and verify its email. In Firebase Console → Authentication → Users, copy that account's UID. Set `ADMIN_FIREBASE_UID=your-owner-firebase-uid` in `server/.env`, restart the backend, then run from the project root:

```powershell
npm.cmd run admin --workspace server -- owner@example.com
```

This trusted local script sets the Firebase custom claim `admin: true` only for the configured verified owner while preserving other claims. Sign out and sign in again to refresh the token. Only the owner sees **Account → Open admin dashboard**, after backend authorization. There is no public admin footer link or admin login screen. Every admin API requires the exact configured UID, verified email and admin claim; other users with admin claims are denied. An empty `ADMIN_FIREBASE_UID` disables admin access. Hiding the link is a UI measure; server authorization provides access control.

Dashboard includes revenue and order counts, shoe creation/editing/archive, stock by UK size, fulfillment status, return review, pickup/received stages, online refunds and recording completed COD bank transfers. Archives retain order history.

## Verification

Test email registration, returning login, Google login, password reset, session reload and sign-out using your Firebase project. Check a customer receives HTTP 403 for admin endpoints. Admin claims and disabled/revoked users must be verified with your real project. Existing local JWT sessions are discarded; previous accounts need Firebase registration. Legacy MongoDB accounts are linked by email only if Firebase marks that email verified. No fake Firebase sessions or demo admin access are provided.

Official references: https://firebase.google.com/docs/auth/web/start and https://firebase.google.com/docs/auth/admin/verify-id-tokens and https://firebase.google.com/docs/auth/admin/custom-claims.
