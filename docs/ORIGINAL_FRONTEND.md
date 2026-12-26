# Makers & Muse — Handmade Art Marketplace (Frontend)

A complete, responsive frontend marketplace built from scratch with **React.js**, **Vite**, **Tailwind CSS**, **React Router DOM**, and **Lucide React** following the warm ivory, cream, beige, dark brown, muted gold, and sage green **Makers & Muse** brand identity and original logo.

> **Important Demo Notice:** This repository is a **frontend demonstration application** using local React state + `localStorage` persistence and mock data. No real backend server, payment gateway, shipping API, KYC verification, email service, or real-time WebSocket chat is connected.

---

## 1. Project Overview

Makers & Muse connects independent artists, handmade creators, small creative businesses, and customers across three unified modules sharing the same design system:

1. **Customer Website** — Browse, filter, wishlist, moodboard curation, step-by-step Gift Box Builder, cart, mock checkout, order tracking & return/damage reporting, and customer account settings.
2. **Artist / Seller Dashboard** — Studio metrics, product listing CRUD, Add Product submission queue, order status management, custom requests, earnings & 10% proposed commission breakdown, verification UI, and customer chat.
3. **Admin Dashboard** — Warm editorial KPI dashboard with Sales Overview SVG chart, Top Artists, Platform Insights, Customer Management, Artist Verification, Product Approval queue, Order Management, configurable Commission Management, Refund & Complaints, Coupons, Reports, Categories, and two-panel **Chat Management**.

---

## 2. Features

- Original transparent **Makers & Muse** logo (`public/assets/logo/makers-muse-logo.png` & mark `makers-muse-mark.png`) preserved without redesigning proportions or colors.
- Responsive layouts across desktop, laptop, tablet, and mobile with collapsible sidebars and mobile drawers.
- Working frontend state persisted in `localStorage` (cart, wishlist, moodboards, gift boxes, orders, products, coupons, conversations, cookie choices, and demo auth session).
- **All 10 Draft Legal & Policy Pages** with sticky section table of contents and editable legal/business placeholders.
- **Cookie Consent Popup** with `Accept All`, `Reject Optional`, and `Manage Preferences` modal (`Essential` locked on; `Functional` and `Analytics` opt-in).
- **Protected Role-Based Routing** for Customer, Artist, and Admin flows.

---

## 3. Technology Stack

- **React 18** (`JSX`)
- **Vite 6**
- **Tailwind CSS 3.4** (primary styling)
- **React Router DOM 6**
- **Lucide React** (icons)

---

## 4. Project Folder Structure

```text
makers-and-muse/
├── public/
│   ├── assets/
│   │   ├── logo/          # Original Makers & Muse transparent logo & mark
│   │   └── products/      # Cohesive handmade studio product photography
│   └── favicon/
├── src/
│   ├── components/common/ # BrandLogo, BotanicalDecor, ProductCard, Footer, CookieConsent, Toast, StatusBadge, ArtistAvatar
│   ├── config/            # marketplace.js (10% commission & editable legal placeholders)
│   ├── context/           # AuthContext.jsx, StoreContext.jsx, CookieContext.jsx
│   ├── data/              # products/, artists/, orders/, chats/ mock datasets
│   ├── layouts/           # CustomerLayout.jsx, ArtistLayout.jsx, AdminLayout.jsx
│   ├── pages/
│   │   ├── auth/          # LoginPage.jsx, SignupPage.jsx
│   │   ├── customer/      # Home, Explore, ProductDetails, Artists, ArtistProfile, Wishlist, Moodboard, GiftBoxBuilder, Cart, Checkout, Orders, Account, CarePlan, About
│   │   ├── artist/        # Dashboard, Products, ProductForm, Orders, CustomRequests, Earnings, Profile, Verification
│   │   ├── admin/         # Dashboard, ChatManagement, Customers, Artists, ProductApproval, Orders, Commissions, Complaints, Coupons, Misc
│   │   └── legal/         # LegalPolicyPage.jsx (all 10 draft policies)
│   ├── policies/          # policiesData.js (editable structured legal policy drafts)
│   ├── routes/            # ProtectedRoute.jsx
│   ├── styles/            # index.css
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
└── README.md
```

---

## 5. Installation & Running Locally

```bash
npm install
npm run dev
```

To create a production build and preview it locally:

```bash
npm run build
npm run preview
```

---

## 6. Testing accounts

The original sample sign-in data has been retired. See [local testing](TESTING.md) for emulator-only accounts.

## 7. Legal Policy Information

All 10 draft policies are accessible from the footer and at `/policies/:slug`:

1. Terms & Conditions
2. Privacy Policy
3. Return & Refund Policy (preserves defective, damaged, incorrect & custom-product defect remedies)
4. Shipping & Delivery Policy
5. Payments & Pricing Policy (discloses proposed 10% commission)
6. Artist & Seller Policy
7. Intellectual Property Policy (artists retain copyright)
8. Community Guidelines
9. Cookie Policy
10. Grievance & Customer Support

All unconfirmed entity details (legal entity name, registered address, support/legal emails, Grievance Officer, payment gateway partner, jurisdiction, last updated date) live in `src/config/marketplace.js` as editable placeholders. Have a qualified lawyer review all policies prior to launch.

---

## 8. Future Backend Integration Checklist

- Replace `AuthContext` demo login/OTP with real server-side authentication & RBAC.
- Connect products, artists, orders, moodboards, and reviews to a database API (PostgreSQL/MongoDB).
- Integrate a compliant payment gateway (Razorpay / Stripe / Cashfree) for real UPI, Card, Net Banking & Wallet payments.
- Add real image/document storage (S3/Cloudinary) for product galleries and artist KYC verification.
- Integrate courier/logistics APIs (e.g., Shiprocket) for live tracking webhooks.
- Replace mock chat state with WebSockets/real-time messaging and moderation logging.
- Configure official transactional email/SMS services and GST invoicing.
