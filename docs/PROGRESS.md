# Implementation report

Added opt-in delivery from main with manual API-only and full release checks. Activation, HTTPS and live verification remain pending. See [deployment instructions](GITHUB-ACTIONS.md).

The workspace is an integration build. No cloud resources, credentials, domains, SMS services or payments were activated.

| Phase | Implemented | Remaining |
|---|---|---|
| 1 | Preserved the integrated patch and earlier development. Updated the JSX inventory | Data-dependent control checks and legacy data review |
| 2 | TypeScript API, restricted Firestore rules and indexes, emulator isolation | Stage IAM and index checks |
| 3 | Email, Google login and linking, verified phone, TOTP enrollment and challenge, restricted operator tool | Provider, account recovery and abuse-control tests |
| 4 | Product, profile, verification and complaint image workflows with private S3 staging, WebP conversion and local in-memory test storage | Cloud permissions, expiry and retention tests, variants and stock editing |
| 5 | Catalog, saved gifts, boards, coupons, cart and dynamic shipping and tax estimates | Catalog pagination UI and multi-device conflict handling |
| 6 | Retry-safe checkout, total change rejection, manual bank review, split delivery, complaints and returns | Test operational bank exceptions with the owners |
| 7 | Merchant settings, commission, refund approval, manual allocation and settlement records, per-order reconciliation and reports | Independent daily statement check, late credits and recovery after seller payment |
| 8 | Firestore chat stream, history, unread and read state, notification inbox, FCM opt-in and background delivery worker | Verify device delivery, reconnects, worker retries and push consent in staging |
| 9 | Route splitting, image loading, shared concurrent reads and removal of sample endorsements, placeholder newsletter and social controls | More populated account tests, accessibility and load checks |
| 10 | Emulator tests, desktop and mobile Chromium suite, Nginx event stream settings and Hosting caching | Additional browsers, real integrations, release and security review |

Read [remaining tasks and configuration](REMAINING_TASKS.md) before staging. The production build splits pages by route. Tests use synthetic data and a simulated admin second-factor claim. No cloud deployment was performed.

See TESTING.md for exact coverage, API_DOCUMENTATION.md for permissions, SBI_UPI_PAYMENT_FLOW.md for provisional calculations and PRODUCTION_CHECKLIST.md for release gates.

## Artist signup and returns
Artist profiles now require artist-1 and returns-1 consent in both signup paths. The API records those versions and server time with the user's consent record. No company number or GSTIN field is required. Existing profiles are unchanged. Return requests can identify an order line or the whole order and show the reference and review status in My Orders. Refunds remain separate and manual. The seven-day voluntary window and two-business-day refund initiation aim are editable copy for manual review, with no automatic denial. When terms change, preserve the prior source revision and update client and API version identifiers together.

Run npm run build:api and node --test server/agreements.test.js for the isolated tests. Run npm test with Java and Firebase emulators for the full suite.

## MAM-Update.patch verification

All 16 paths applied cleanly on the current worktree. Existing files, uncommitted work and the original patch were retained. A pre-change source archive sits beside this project. It excludes Git metadata, dependencies, logs and generated builds.

My Orders now offers one Return or get help action for verified orders. Customers choose a reason, an optional item and a short description. Staff can reply when changing the review status. The API saves the response, an audit entry and a customer notification in a single transaction. Identical retries do not create extra notifications. No complaint action authorizes a transfer. The request history is paged by customer and time. Install the complaints index in any future approved staging environment.

Seller updates now identify the affected order items. Status tabs include mixed orders when one of their shipments matches. Browser reads made at the same time for the same path and account share one in-flight request. A loading message and retry action distinguish an unavailable order history from an empty one.

Local builds and all four npm test cases passed. See TESTING.md for browser checks and limitations. Google, live MFA, S3, FCM and production deployment remain outside this verification.

## Latest local verification

- All four Node tests passed with the demo-mam Auth and Firestore emulators.
- Chromium passed 80 route checks across the three roles at two viewport sizes. Signup, a return request, support chat and the additional mobile checkout to desktop operator review passed. The harness simulates admin MFA claims and uses an invalid QR host.
- The production frontend build passed with a 484.01 kB entry chunk, 128.10 kB gzipped. Page chunks load separately.
- The [control inventory](CONTROL_AUDIT.md) covers 144 button elements, 24 forms and 86 literal internal link targets. This is static coverage. Individual control behavior in every role and data state remains a release check.

## GitHub Actions integration

The pipeline runs the Firebase and browser tests with a single TypeScript compilation and a single frontend build. It includes the legacy in-memory test and verifies both build outputs. Deployment is locked in source, including manual dispatch. See [GitHub Actions](GITHUB-ACTIONS.md) for infrastructure prerequisites and recovery steps. Confirm the current main branch has no overlapping frontend workflow before merging.

## Mobile verification follow-up

The hosted Chromium run flagged horizontal overflow at 390 px on the artist verification screen. The native file picker now fits its card, uses an associated label and references its format guidance. The browser test checks both the picker bounds and the full page at 320 and 390 px, in addition to the existing route sweep.

## Dedicated Google administrator sign-in

Added restricted enrollment invitations and explicit administrator provisioning for Google accounts with Firebase TOTP. Deployment alone grants no privileges. Identity Platform setup, TOTP activation, approval, enrollment, recovery testing and live acceptance are separate steps. Existing customers, artists and phone-based operators keep their current login requirements.

## Marketplace discovery

- Run npm run build to generate robots.txt, sitemap.xml, responsive hero images and public HTML previews. Firebase Hosting uses clean URLs and app.html for SPA fallbacks. Keep the same deployment command.
- Production builds query only the unauthenticated public product and artist feeds, matching the first 40 results shown by the store for each. No signed image links are copied. Uploads use the brand preview image. With no API or during demo builds the four core URLs are still generated.
- Prices and availability use the current public catalog after React loads. The API reads one inventory document per listed item, returning only a boolean for availability. Static previews and sitemap entries refresh on each Hosting build. Rebuild after catalog changes, especially removals.
- After deployment verify the domain in Search Console, submit https://makersandmuse.com/sitemap.xml and inspect the homepage and an approved product. Private route noindex rules supplement existing access controls.

## Email-based registration
Customers and artists can finish signup with a verified email without SMS. Existing linked numbers, checkout delivery numbers and both admin MFA paths retain their checks. No billing or provider changes required.

## Artist application review
An artist account can exist before seller approval. The verification page accepts a private description, 1–3 private artwork samples and separate proof. Unapproved artists must add artwork before review. Existing applications can use a saved biography and reuse their proof. Only a pending application can be approved, with a revision check to prevent stale decisions. The public artist list is separate from the paged admin queue.

## Explore categories
Show the six homepage choices for browsing and listing until admins configure categories. Include approved product categories in Explore. The Category button expands and collapses choices. Apply Filters keeps multiple choices in the URL and Reset removes them. Covered by desktop and mobile browser tests.

## Storefront loading

Removed the timed portal overlay. Homepage navigation and categories can render during account and catalog loading. Other routes still wait for cart and account hydration. The original image assets and markup are unchanged. Portal layouts and notifications load on demand, and fonts load without blocking the page.

Public catalog GETs skip unnecessary headers. Guest browsers can reuse products for 15 seconds and categories for 60 seconds. Signed-in requests bypass that cache. Session verification, MFA, pricing and inventory checks remain server-side. The mobile smoke test holds the product response until homepage navigation is usable.

## Browser credential safeguards

Firebase Admin and S3 use server-side runtime credentials. Keep private values outside the checkout and Hosting directory. Use the EC2 role and application default credentials. Never paste service account JSON or private keys into frontend settings.

Vite checks the resolved public settings against scripts/browser-boundary.mjs. Browser code references individual fields. The public directory and final Hosting build are checked for credential filenames and common secret patterns. These checks supplement code review. Firebase web configuration and the public push key remain visible to browsers.
