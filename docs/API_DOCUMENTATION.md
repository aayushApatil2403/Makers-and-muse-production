# REST API v1

Use /api/v1 as the prefix and JSON request bodies up to 32 KiB. Public GET routes are health, products, artists, pricing and categories. For all other calls send Authorization with Bearer followed by the Firebase ID token. Refresh expired tokens through the Firebase SDK. Errors return an error string. Check 400 for input, 401 for authentication, 403 for access, 409 for conflicts and 429 for throttling.

| Method and path | Meaning |
|---|---|
| POST /session | Existing account sends {}. New account supplies name, role customer or artist, acceptedTerms true and optional marketingConsent. New artists also supply artistAgreement set to artist-1 and returnAgreement set to returns-1. Missing artist consent returns 422 |
| PATCH /profile | Update name and city |
| GET /export, POST /deletion-request | Limited data snapshot and request timestamp |
| GET, PUT /personal | Replace bounded cart, addresses, wishlist, followedArtists, moodboards and savedGiftBoxes for current UID |
| GET /products?after=ID | Next 40 approved products after the last document ID |
| GET /coupons/CODE | Validate active status, expiry and available uses |
| POST /orders | items containing id and qty, addressId, delivery standard or express, acceptedTerms true, optional coupon, UUID requestId and expectedTotal in paise. Same payload and requestId reuse the order. A changed amount on creation returns 409. Returns settings, deadline and paise total |
| GET /orders | Latest 30 parent orders owned by caller |
| POST /orders/ID/submissions | utr as a 12-digit string. Returns submission ID and review state |
| POST /orders/ID/complaints | For your own verified order send type, notes (1–1000 characters) and optional itemId and attachmentId. Returns a request id. Types are Return Request, Damaged Product, Missing or incorrect item, and Cancellation |
| GET /my-requests | Up to 30 of your requests, newest first. Pass before=ID for the next page. Includes status and customer-facing reply |
| GET, POST /refunds | Own refund records or request by order, amount in paise and reason |
| GET, PUT /artist/profile | Studio details |
| POST /artist/verification | file ID of processed private image |
| POST /products | Approved artist lists title, description, category, pricePaise, image and stock |
| GET /artist/products, PATCH /artist/products/ID | Own listings, change pricePaise or archive true |
| GET /artist/orders, PATCH /artist/orders/ID | Own verified groups and next status |
| GET /artist/earnings | Up to 40 earnings records |
| GET, POST /custom-requests | Own briefs, create with productId and details |
| PATCH /artist/requests/ID | Accepted or Rejected |
| GET, POST /conversations | List threads or create with optional artistId |
| GET, POST /conversations/ID/messages | Page with before=ID or send text |
| GET /conversations/live | Authenticated event stream with the latest 30 summaries. Reconnect on expiry. Pass before=ID to GET /conversations for older rows |
| POST /conversations/ID/messages/read | lastId of the newest visible message. Stale acknowledgments do not clear newer unread counts |
| GET /notifications, PUT or DELETE /push | Page with before=ID. Manage this account’s browser token with a token field |
| PUT /uploads/ID/local | Emulator-only authenticated binary upload when the initial URL is null. Use the original MIME and byte count |
| POST /uploads | purpose, size in bytes and type. PUT the image to the signed URL with matching Content-Type and If-None-Match set to * |
| POST /uploads/ID/finish, GET /uploads/ID | Decode and re-encode, then request a short-lived private link |

## Administrator calls

Requires admin record, custom claim, MFA and explicit permission matching the first path segment after admin. Examples include payments, settings, reports and finance. File reads require files:verification or the equivalent purpose permission. finance allows viewing both financial queues. refunds and settlements independently control changes.

| Path under /admin | Action |
|---|---|
| GET /users, PATCH /users/ID | List customers and set suspended |
| GET /artists, PATCH /artists/ID | Review submissions and set approved |
| GET /products, PATCH /products/ID | Pending products, status APPROVED or REJECTED with reason |
| GET /orders, /reports, /audit | Recent orders, aggregates and recent audit records |
| GET /payments, /payments/ID/history | Review queue and immutable submissions |
| POST /payments/ID | submission and action. VERIFIED also requires checkedBank true, credit in paise and matching utr. MISMATCH requires the observed credit and matching reference. Other actions are CORRECTION, REJECTED and FLAGGED |
| GET /finance | Recent refunds and earnings |
| GET /finance/ORDER_ID | Recorded bank credit, refunds, commission, transfers, balances and discrepancies |
| POST /finance/REFUND_ID/reconcile | Requires finance, refunds and settlements. Send note, marketplace in paise and deductions with earning and amount. Only a completed refund can be allocated |
| POST /refunds/ID, /settlements/ID | amount and action APPROVE or CONFIRM with a unique transfer reference. Refunds also allow REJECT |
| GET, PUT /settings | Full checkout configuration requires merchant, upi, HTTPS qr, standard, express, freeAt in paise, taxBps and commissionBps |
| PATCH /settings | Change commissionBps for future orders |
| GET, POST /coupons, PATCH /coupons/CODE | Create code, type, value, validity, usageLimit or toggle active. Flat amount is entered in whole rupees and converted to paise at checkout |
| PATCH /categories | name and archive boolean |
| GET /complaints, PATCH /complaints/ID | status and resolutionNote (up to 120 characters, visible to customer). Updates also create a notification and audit record |

Read types and constraints in server/src. No genuine merchant settings are included. Do not retry order creation blindly after timeouts. Check customer history first.
