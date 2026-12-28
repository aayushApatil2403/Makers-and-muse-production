# Test evidence

Run npm test from the project root with Node 24 and JDK 25. The CLI uses only demo-mam. The workspace run used npm test, which builds TypeScript and runs firebase emulators:exec. Tests use loopback HTTP and generated emulator verification codes. No external SMS or transfers occur.

The five Node tests include an archived in-memory SQLite adapter check. The other four cover the ten policy pages, registration and request validation using doubles, integer rounding and an integrated scenario with multiple assertions. The scenario checks denied Firestore reads, invalid tokens, verified email/password accounts, no-phone blocking, OTP linking to the same UID, standalone phone rejection, repeated session lookup, role escalation, suspension, private data isolation, saved gifts and boards, chat authorization, local PNG conversion, private file access, two sellers, server totals, UTR validation, duplicate claims, customer payment denial, simultaneous approval, inventory release, coupon release, partial refund limits and artist product permissions. The concurrency test calls the review service with test operator IDs. It does not exercise successful MFA in the browser.

Before release test Google popup, verification links, password recovery, actual repeat login, phone replacement, provider collisions, admin MFA enrollment and positive permission cases. Test two browsers against one cart, admin dashboards, seller delivery, reconciliation after refunds, transfer references, private object expiry, FCM, unsupported file content, App Check, real indexes and restoration in isolation. Repeat desktop and mobile navigation checks after the React Router upgrade. No production or external integration test has run.

## Patch regression coverage

The integration scenario also registers an artist with the current agreement versions, checks missing consent and asserts only one timestamped record across repeat sessions. A seller delivers one part of a two-artist order. The buyer creates an item return and a whole-order request. The test rejects unpaid orders, blank notes, unknown products, other customers and unauthorized reviewers. A simulated administrator claim on a verified emulator identity exercises review permissions, customer replies, idempotent notifications and audit writes. It does not test an actual MFA challenge.

An earlier temporary Chromium check at 390 × 844 used Vite, Express, Firebase Auth and Firestore locally. It exercised the required checkbox, email signup, phone linking with the emulator code, artist dashboard access, returning buyer login, delivered filter, item return, reference persistence after reload and the returns policy. Email verification was set by the test harness and a synthetic verified order was seeded. The first 12-second reload check timed out. The longer diagnostic run confirmed the stored request. The combined browser run passed after the loading and concurrent-read changes. No real personal data, SMS or money was used.

## Repeatable browser and integration checks

Use Node 24, JDK 25 and Linux Chromium. From the repository root, run the commands separately, with the API, Vite and emulator ports free.

```sh
npm ci
npm ci --prefix tests/browser
npm test
npm run test:browser
npm run test:checkout
npm run build
```

The browser dependencies are isolated from the application bundle. Both browser scripts require demo-mam and restrict browser requests to loopback. No real OTP or bank transaction is performed. The test process simulates the admin and TOTP claims for one verified emulator identity. The application has no test login endpoint.

The browser suite exercises artist consent, signup with verified email and no phone, buyer login, a delivered item return, persistence and the policy page. It checks 40 paths at 1366 × 844 and 390 × 844, with a support message and administrator reply. It flags page exceptions, route mismatches, horizontal page overflow and API errors during the role sweep. It uses client-side navigation and several empty-list states. The first sweep exposed an unsupported descending document key query. The rerun passed after bounding the daily sales query by date.

The API tests also cover private WebP image access, live inbox delivery and read state, pricing visibility, stale total rejection, order retry, reports, explicit refund allocation and repeated settlement confirmation. Review [the control inventory](CONTROL_AUDIT.md) separately. Still exercise populated product moderation, gallery and avatar expiry, real provider challenges, address changes, coupon boundaries, approval denials, delivery errors, long chat histories, permission changes mid-session and keyboard navigation on additional devices. A route rendering successfully does not verify every control.

The separate checkout run passed. A 390 px customer view opened a synthetic product, added it to the cart, saved an address, selected express delivery, accepted the policies and reserved the order. The test verified a 13,600 paise total and pending review after a synthetic reference submission. The 1366 px administrator view recorded the matching synthetic credit. The test then verified 1,200 paise commission and 10,800 paise seller earnings. These are fixture amounts only.

## Combined CI

Run `npm run ci` after installing both lockfiles to reuse the compiled API across the three isolated suites. The combined command includes the production frontend build. See [GitHub Actions](GITHUB-ACTIONS.md) for triggers and deployment controls.
