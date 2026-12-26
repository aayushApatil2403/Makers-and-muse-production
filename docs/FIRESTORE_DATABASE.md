# Firestore map

A collection holds documents. A slash indicates a document or a nested collection. The Firebase UID identifies the owner. Each message and submission has its own document.

```text
users/uid ── customerProfiles/uid or artistProfiles/uid ── artistVerifications/uid
  ├─ consentRecords, uploads, pushTokens, notifications
  ├─ carts/uid.data ── cart, addresses, wishlist, followedArtists, moodboards, savedGiftBoxes
  ├─ customRequests
  └─ conversations/id/messages/id
products/id ── inventory/id (available, reserved)
marketplaceSettings/checkout ── coupons/code ── couponUsage/order
orders/id (uid, address, item snapshots, commission, delivery, tax, discount,
           deadline, gift details, payment, status and fulfilment)
  ├─ paymentSubmissions/id ── utrClaims/reference
  ├─ orderStatusHistory/id
  ├─ sellerOrders/id ── artistEarnings/id ── artistSettlements/id
  └─ complaints, refunds ── transferReferences/reference
auditLogs/id ── payment verification history and other sensitive events
dailySales/IST-date ── verified gross receipts
```

Order items, reservations and payment state are bounded fields on the parent. A maximum of 30 distinct products keeps a transaction bounded. Payment history is append-only through the API. Returns currently use complaints. Product variants and detailed per-line returns remain planned. Personal data is a single bounded document per user with last-writer-wins updates. Split into subcollections before raising limits. Public listing pages accept an after cursor. Message history uses before. Other lists have bounded first pages.

Rules deny all client operations. Admin SDK bypasses them. The API must check every resource. Composite indexes are in firestore.indexes.json. Test indexes against an isolated project before release. Archive listings, preserve financial snapshots and never cascade-delete payment records on a user deletion request.

## Additive integration fields

Conversation summaries use at, lastId, lastMessage, names, unread and read alongside the member list. Messages remain in the messages subcollection. The API streams the latest 30 summaries and pages older records. Support operators share a read state. Notification documents may include pushDue, attempts, processedAt or pushFailed. The SHA-256 token key identifies a browser registration in pushTokens. The raw delivery token stays server-side.

A checkout created with a request ID stores a fingerprint and uses an ID derived from the customer and request. Bank verification stores verifiedCredit and verifiedBy. Refunds can include marketplace, deductions and reconciledAt. Orders track refundHeld and reconciledRefunds. Each deduction reduces pending earnings and increases deducted. Completed settlement history stays intact. These fields do not require a bulk rewrite. Review legacy records for missing fields before launch.

Uploads store purpose, owner, processing status and timestamps. Approved catalog and profile records reference imageId and avatarId. Complaint evidence references attachmentId. Never persist presigned URLs as permanent object identifiers.
