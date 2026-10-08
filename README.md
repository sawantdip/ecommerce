# STRIDE - MERN shoe store

A dedicated React shoe storefront with Express/Node.js, MongoDB, Firebase Authentication and Razorpay. Client and server have separate package.json files, joined by root npm workspaces.

## Modules

- client/: React, Vite, Firebase Web SDK, storefront, account screens and admin dashboard.
- server/: Express, MongoDB models, Firebase Admin token validation, payments, inventory, order fulfillment and returns.
- client/.env: public Firebase web configuration.
- server/.env: private MongoDB, Firebase Admin and Razorpay configuration.

## Run

1. Install Node.js 22.12+ and run npm.cmd install from the root.
2. Run npm.cmd run dev. Storefront: http://localhost:5173; backend: http://localhost:5000.
3. For independent terminals: run npm.cmd run dev inside client/ and inside server/.
4. Configure Firebase using FIREBASE_SETUP.md. Enable Email/Password and Google providers and add authorized domains. No local JWT/password login remains.
5. Set a MongoDB Atlas or replica-set URI in server/.env; orders use transactions for stock reservation. Run npm.cmd run seed to add the sample shoe collection if no shoe-category products exist. Existing records are preserved.
6. Configure Razorpay using RAZORPAY_SETUP.md. Test keys and signed webhook setup are needed before actual payment/refund testing.

## Shoe shopping

Sample shoe catalog includes Sneakers, Running, Casual, Formal and Sandals with brand filtering, name search, sorting, new arrivals, wishlist and bag. Customers must select a UK/India size; each size is a separate cart row. Backend reserves the exact size inventory atomically and calculates the price from MongoDB. Unpaid COD cancellations restore the same size stock. Size-guide measurements are approximate; replace them with manufacturer measurements for actual products. Product imagery/descriptions are sample content.

## Firebase customer and admin access

Email/password signup/login, Google login, verification email, password reset, automatic token refresh and sign-out use Firebase. Express verifies Firebase ID tokens with revocation checking. MongoDB stores user profiles and business data, not passwords. Old local sessions are discarded. Legacy accounts can link by verified email; already-bound Firebase UIDs cannot be replaced.

Create and verify your owner account through Firebase login. Set ADMIN_FIREBASE_UID in server/.env to that exact Firebase UID, restart the backend, then run from the root:

    npm.cmd run admin --workspace server -- owner@example.com

Sign out and sign in again. Only the configured owner sees Account > Open admin dashboard. The public footer has no admin link. This trusted local command adds a Firebase admin custom claim. The backend requires the exact owner UID, verified email and admin claim, ignores roles submitted by customers and protects all admin endpoints. A missing owner UID disables admin access.

## Dashboard

Overview shows collected revenue, order counts, active products, open returns and low-stock sizes. Products supports adding/editing shoes, price, brand, category, image, description, badges, size inventory and archive/restore. Orders supports processing, shipping and delivery. Returns supports approval/rejection with reasons, pickup and received stages, Razorpay refunds and recording completed COD bank transfers. Product archive preserves history; courier pickup is coordinated manually.

## Returns and payments

Whole-order return/replacement requests follow each purchased product policy (default seven days; zero disables that option). A mixed order uses the shortest applicable window, once per order. Flow: Requested > Approved/Rejected > Pickup scheduled > Received > Refund pending > Refund processing > Refunded. Online refunds use Razorpay; signed refund webhooks record completion. Uncertain gateway results require manual review before retrying. COD refunds require an actual external bank transfer before recording its reference. Returned stock is not automatically re-listed before inspection.

Online orders cannot cancel through the app until gateway payment reconciliation is implemented. Pending online orders retain reserved stock and require store reconciliation. Partial-item returns, automated courier booking, invoices, transactional notifications and payment reconciliation jobs are not implemented.

## Checks and production

npm.cmd test checks Firebase auth boundaries, legacy account linking, shoe-size validation, payment signatures, return rules, MongoDB image handlers and separate frontend/backend URLs. npm.cmd run build produces client/dist. npm.cmd start serves the API and built storefront using paths independent of the current working directory. Set SERVE_CLIENT=false for a separate frontend Static Site.

Before launch, validate actual Firebase providers and admin claims, MongoDB transactions, test-mode payment capture, webhooks and refunds using your accounts. Browser visual QA and external services cannot be verified without configured access. Configure production HTTPS, allowed origins, shipping operations, support, store policies and real product content. Google Fonts and Unsplash images are external sample assets.

## Detailed shopping flow

Product details now include image gallery/zoom, size selection, Add to cart, Buy now, price savings, seller, specifications, configurable COD and separate return/replacement eligibility. No generated customer reviews are displayed. Cart shows per-item policy, save for later and a separate price breakdown. Buy now purchases one selected pair and preserves the existing bag. Checkout checks every item against its delivery pincode and disables ineligible payment methods.

The delivery API uses store-configured product coverage (an empty pincode list means all valid Indian pincodes) and estimated delivery-day ranges. It is not a live courier serviceability integration. Admin product editing configures COD, return/replacement windows, coverage, delivery estimates and actual product photo URLs/specifications. Sample catalog policies/specifications are demonstration content; review them before real sales.

A replacement request lets the customer choose replacement sizes. Flow: Requested > Approved/Rejected > Pickup scheduled > Received > Replacement shipped > Replaced. Stock for all replacement items is reserved in one MongoDB transaction at dispatch; duplicate dispatch attempts do not reserve stock twice. Returned shoes are not automatically re-listed. Replacement requests do not initiate refunds.

## Manual order tracking and refunds

The owner dashboard can add shoes, edit policies and stock, approve/reject service requests and manually advance orders through Processing, Shipped, Out for delivery and Delivered. Tracking update records courier, AWB/tracking number, HTTPS courier link, expected delivery date and a customer-visible note. My orders shows progress and timestamped update history; dates are rendered in India time. Tracking is manually entered, not automatically synced from couriers. Concurrent fulfillment/service updates are checked against the current state to prevent stale changes.

Refund panels show amounts, status and references. Online refunds can be checked against Razorpay directly; review-required requests can be reconciled by entering the existing provider refund ID. The server verifies the payment ID, amount and currency before recording completion. COD refunds are external bank transfers with a recorded reference. Admins cannot manually pretend an online refund succeeded. Actual provider operations need your Firebase Admin and Razorpay credentials.

## Device photo uploads

Owner dashboard > Products > Add shoe/Edit shoe supports selecting or dragging JPG/PNG/WebP photos from your device. Preview uploaded photos, remove them from the product gallery or set the main photo, then save the product. Up to eight photos total, five MB per file. Upload APIs require owner authorization. The server decodes real image bytes, rejects unsupported files, removes metadata and saves resized WebP images with generated filenames.

Uploaded images are stored as optimized WebP bytes in the MongoDB photos collection and served through /uploads/. MongoDB must be connected for uploads. Photos survive Render restarts and redeploys without a persistent disk. Photo storage uses the database storage allowance; include it in backups. Images uploaded to a canceled product form remain in MongoDB; removal from the gallery does not delete photos referenced by older orders. Run npm run photos:migrate locally before deployment if older generated photos exist in uploads/.

## GitHub and Render

See [DEPLOY_RENDER.md](DEPLOY_RENDER.md) for GitHub setup, required environment variables and Render deployment. The repository includes GitHub Actions checks and a Render Blueprint for a free backend Web Service plus a frontend Static Site, with photo bytes stored in MongoDB.
