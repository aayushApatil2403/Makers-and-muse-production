# Manual SBI review

```text
Cart → server validates stock and settings → reserve → PENDING
 → customer pays separately → submits UTR → PAYMENT_UNDER_REVIEW
 → operator checks actual bank credit, amount and reference
    ├─ correction or rejection → release claim → resubmit before deadline
    ├─ mismatch or flag → hold for reconciliation
    └─ verified → CONFIRMED → one seller order per artist
          → Processing → Shipped → Delivered
```

No screenshot proves a credit. No code moves money. A transaction checks the current submission and reference claim, consumes reserved units and records the reviewer. Repeat approval cannot create a second seller order. Unsubmitted, rejected or correction orders expire after 15 minutes. Submitted cases stay held for an operator. Do not ask a customer with a late credit to pay again. Reconcile manually before any new allocation. The late-credit queue and bank reconciliation process remain unfinished.

Provisional calculation for review, in paise

```text
quantity × catalog price → line gross → commission at stored basis points
line gross − commission → pending artist earnings
goods + packaging − coupon + shipping + calculated tax → expected credit
refund request → review → approved → manual transfer → confirm reference
delivered earnings → approve → manual transfer → confirm settlement
```

The prototype deducts commission from artist gross, treats discounts as platform-funded, and taxes discounted goods and packaging before shipping. Confirm these choices, tax treatment, rounding, 12-digit reference format, packaging fees and deadline before use. The original proposed settings are 1000 commission basis points, 5000 standard and 10000 express paise, with free standard shipping at 400000 paise. No tax rate or banking credentials are seeded. Partial refund holds block settlement pending manual allocation. In Admin Finance, look up the order and compare credits, refunds, commission, pending earnings and recorded payouts. After confirming the manual refund, assign its full amount to the marketplace and eligible pending seller balances. A completed seller transfer cannot be changed. Any separate recovery from a paid seller requires external bank reconciliation.
