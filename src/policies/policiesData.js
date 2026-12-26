export const POLICIES_INDEX = [
  { slug: 'terms-and-conditions', title: 'Terms & Conditions', shortTitle: 'Terms & Conditions', category: 'Platform Rules' },
  { slug: 'privacy-policy', title: 'Privacy Policy', shortTitle: 'Privacy Policy', category: 'Data & Privacy' },
  { slug: 'return-and-refund-policy', title: 'Return & Refund Policy', shortTitle: 'Returns & Refunds', category: 'Orders & Buyer Protection' },
  { slug: 'shipping-and-delivery-policy', title: 'Shipping & Delivery Policy', shortTitle: 'Shipping & Delivery', category: 'Orders & Buyer Protection' },
  { slug: 'payments-and-pricing-policy', title: 'Payments & Pricing Policy', shortTitle: 'Payments & Pricing', category: 'Orders & Buyer Protection' },
  { slug: 'artist-and-seller-policy', title: 'Artist & Seller Policy', shortTitle: 'Artist & Seller Policy', category: 'Creator Terms' },
  { slug: 'intellectual-property-policy', title: 'Intellectual Property Policy', shortTitle: 'IP & Copyright', category: 'Creator Terms' },
  { slug: 'community-guidelines', title: 'Community Guidelines', shortTitle: 'Community Guidelines', category: 'Platform Rules' },
  { slug: 'cookie-policy', title: 'Cookie Policy', shortTitle: 'Cookie Policy', category: 'Data & Privacy' },
  { slug: 'grievance-and-customer-support', title: 'Grievance & Customer Support', shortTitle: 'Grievance Support', category: 'Support & Redressal' },
];

export const ARTIST_VERSION = 'artist-1';
export const RETURN_VERSION = 'returns-1';
const pages = [
  [
    "Shopping with Makers & Muse",
    "About your account",
    "Use your own contact details and keep your sign-in codes private. Account holders and buyers must be 18 or older. A parent can place an order for someone younger.",
    "Before ordering",
    "Review the maker, materials, size, variations, delivery estimate and final price. Agree custom details with your artist before work begins. Payment review and production are separate steps."
  ],
  [
    "How we use your information",
    "Your account and orders",
    "We use your name, email and verified phone for account access. We use addresses, order details and payment references for delivery, payment checks and support. Artists should only receive information needed for their orders.",
    "Your choices",
    "Marketing is optional. Manage preferences in Cookie Settings. Share only necessary details in order messages. Never send passwords, PINs or verification codes to an artist."
  ],
  [
    "Returns, cancellations and refunds",
    "Changed your mind?",
    "For eligible unused ready-made items, request a return within 7 calendar days of delivery. For personalised work, ask to cancel before the artist starts. Once agreed work begins, changes of mind generally cannot be accepted.",
    "Wrong, missing or damaged?",
    "Tell us through My Orders. Reporting damage within 48 hours helps us investigate, but later reports are welcome. Custom pieces are covered too. A video is optional. For confirmed seller errors or defects, we cover return shipping.",
    "How to request help",
    "Open My Orders, choose the order and describe the item and problem. Keep the request number. We review each request and discuss a repair, replacement or refund. For gift boxes, tell us if a missing piece affects the whole gift.",
    "Refunds",
    "We aim to initiate approved refunds within two business days through the original payment method where possible. Bank credit may take longer. Requesting a return does not move money automatically."
  ],
  [
    "From studio to doorstep",
    "Preparation and delivery",
    "Handmade pieces may take time to prepare. Check the listing and checkout for timing and delivery charges. Products from different artists may arrive separately.",
    "Tracking",
    "Check My Orders for fulfilment updates. Report missing parcels, incorrect addresses or damaged items against the affected order."
  ],
  [
    "Paying by SBI UPI",
    "Before paying",
    "Check the order total, merchant and UPI ID. Pay once and enter the transaction reference (UTR). Never send anyone your UPI PIN or OTP.",
    "Manual verification",
    "Our team checks the credit against the bank record. A submitted UTR or screenshot alone does not confirm payment. If money was debited, wait for review before paying again."
  ],
  [
    "Artist agreement",
    "Original work and accurate listings",
    "I will list only work I created or have permission to sell. I will use accurate photos, describe materials, size and handmade variations, and keep prices, stock and preparation times up to date.",
    "Making and shipping",
    "I will agree personalised details before starting, pack items safely, update order progress and inform the team promptly about delays. I will only fulfil orders after payment is verified.",
    "Customer care and returns",
    "I will help resolve missing, damaged, incorrect or defective orders, including custom work. I will follow the return policy and protect customer information, using it only to complete the order.",
    "Payments and earnings",
    "I will keep payments on Makers & Muse and never ask for a PIN or OTP. I will review the commission, deductions and payout terms with the team before listing. An earnings balance is separate from a completed payout."
  ],
  [
    "Artwork and ownership",
    "Creative rights",
    "Buying a physical item does not transfer reproduction rights. Use only images and designs you own or have permission to use.",
    "Private commissions",
    "Artists must obtain permission before sharing customer images, custom designs or testimonials for promotion."
  ],
  [
    "Community guidelines",
    "Working together",
    "Be honest and respectful. Avoid spam, harassment, copied work and misleading reviews. Keep private details out of public posts.",
    "Safe communication",
    "Keep transactions on the platform. Never ask for login codes or redirect buyers to personal accounts."
  ],
  [
    "Cookie and storage choices",
    "Essential storage",
    "Sign-in, security and saved shopping preferences may use browser storage. Your cookie choice is saved on this device.",
    "Optional preferences",
    "You can change optional preferences in Cookie Settings. Marketing permission is separate from account creation."
  ],
  [
    "Help with an order",
    "Request support",
    "Open My Orders, find the affected order and send a request. Include the item, what went wrong and the outcome you prefer. Leave out banking passwords and OTPs.",
    "Following up",
    "Keep the request reference. Our team aims to acknowledge complaints within 48 hours and resolve them within one month of receipt. Check My Orders for updates."
  ]
];
export const POLICIES_CONTENT = Object.fromEntries(POLICIES_INDEX.map(({slug,category}, i) => {
  const [title,...copy] = pages[i];
  return [slug, {title, badge: category, lastUpdated: '25 December 2026',
    intro: '', sections: Array.from({length: copy.length/2}, (_,j) => ({
      id: 'section-'+j, heading: copy[j*2], paragraphs: [copy[j*2+1]]
    }))}];
}));
