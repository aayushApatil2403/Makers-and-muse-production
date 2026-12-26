# What connects where

[Control inventory](FEATURE_MAP.md) captures the original JSX by source line. It is a static inventory, not a browser walkthrough.

| Existing screens | API and data | Outstanding work |
|---|---|---|
| Login, signup, account | Firebase client, session, profile, deletion request | Provider collisions, phone change UI, export and deletion processing |
| Home, explore, artist and artwork detail | Public products and verified studios | Search and filtering cover loaded page only. Ranking, full reviews and pagination controls remain |
| Cart, addresses, wishlist, follows, moodboards, gifts | Owner-only personal document, guest cart IDs in sessionStorage | Conflict resolution, address editing, large collections |
| Checkout and orders | Server quote, reservation, SBI QR, UTR, order history and complaints | Late payment cases, automatic refresh, partial line cancellations |
| Artist studio, approvals and listings | Profile, private image submission, inventory at creation, price revision and archive | Stock adjustments, galleries, variants, full edit UI |
| Artist orders, earnings, requests | Seller groups, ledger and custom requests | Payout reconciliation and returns allocation |
| Administration | Customers, verification, products, orders, payment review, reports, commission, coupons, complaints | Settings, financial reconciliation and moderation tools incomplete |
| Chat and notifications | REST messages and notification records | Real-time updates, unread counts, customer inbox, push delivery |
| About, legal, cookie consent | Original static pages and local choices | Legal approval, consent versioning and newsletter integration |
