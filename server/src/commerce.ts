import { createHash } from 'node:crypto';
import { imageUrl, ownedFile, showProduct } from './storage.js';
import { delivery } from './notifications.js';
import { Router } from 'express';
import { z } from 'zod';
import { db, now, check, id, label } from './firebase.js';
export const commerce = Router();
const money = z.number().int().min(1).max(100000000);
const settings = z.object({
  merchant: label,
  upi: label,
  qr: z.url().startsWith('https://'),
  taxBps: z.int().min(0).max(10000),
  commissionBps: z.int().min(0).max(10000),
  standard: z.int().min(0).max(100000),
  express: money,
  freeAt: money,
});
const config = db.doc('marketplaceSettings/checkout');
const product = z.object({
  title: label,
  customisationAvailable: z.boolean().optional(),
  pricePaise: money,
  category: label,
  description: z.string().max(2000),
  imageId: id.optional(),
  image: z
    .string()
    .regex(/^\/assets\/products\/[a-z-]*\.jpg$/)
    .optional(),
  style: label.optional(),
  materials: label.optional(),
  dimensions: label.optional(),
  preparationTime: label.optional(),
  customisationOptions: z.string().max(300).optional(),
  originalPricePaise: money.optional(),
  stock: z.int().min(0).max(100000),
});
const lines = z
  .array(z.object({ id, qty: z.int().min(1).max(50) }))
  .min(1)
  .max(30)
  .refine((a) => new Set(a.map((x) => x.id)).size === a.length);
export const portion = (amount: number, bps: number) =>
  Number((BigInt(amount) * BigInt(bps) + 5000n) / 10000n);
const paymentRef = z
  .string()
  .trim()
  .regex(/^\d{12}$/);
commerce.use('/admin', (req, res, next) => {
  const a = res.locals.actor;
  check(a.role === 'admin' && a.permissions.includes(req.path.split('/')[1]));
  next();
});
commerce.put('/admin/settings', async (req, res) => {
  const batch = db.batch();
  batch.set(config, settings.parse(req.body));
  batch.create(db.collection('auditLogs').doc(), {
    uid: res.locals.actor.uid,
    event: 'settings',
    at: now(),
  });
  await batch.commit();
  res.json({ ok: true });
});
commerce.post('/products', async (req, res) => {
  const actor = res.locals.actor;
  check(actor.role === 'artist');
  const { stock, ...data } = product.parse(req.body);
  check(data.imageId || data.image, 400, 'Photo required');
  if (data.imageId) await ownedFile(data.imageId, actor.uid, 'product');
  const ref = db.collection('products').doc();
  await db.runTransaction(async (t) => {
    check(
      (await t.get(db.doc('artistVerifications/' + actor.uid))).get(
        'approved',
      ) === true,
    );
    t.create(ref, {
      ...data,
      artistName: res.locals.record.name,
      artistId: actor.uid,
      status: 'PENDING',
      createdAt: now(),
    });
    t.create(db.doc('inventory/' + ref.id), { available: stock, reserved: 0 });
  });
  res.status(201).json({ id: ref.id });
});
commerce.patch('/admin/products/:id', async (req, res) => {
  const ref = db.doc('products/' + id.parse(req.params.id));
  const status = z.enum(['APPROVED', 'REJECTED']).parse(req.body?.status);
  const b = db.batch();
  const listing = (await ref.get()).data();
  check(listing, 404, 'Unknown listing');
  b.create(db.collection('notifications').doc(), {
    ...delivery(),
    uid: listing.artistId,
    event: 'PRODUCT_' + status,
    at: now(),
  });
  b.update(ref, {
    status,
    reason: z
      .string()
      .max(500)
      .parse(req.body.reason ?? ''),
  });
  b.create(db.collection('auditLogs').doc(), {
    event: status,
    product: ref.id,
    uid: res.locals.actor.uid,
    at: now(),
  });
  await b.commit();
  res.json({ status });
});
commerce.post('/orders', async (req, res) => {
  const { uid, role } = res.locals.actor;
  check(role === 'customer');
  const {
    requestId,
    expectedTotal,
    items: requested,
    addressId,
    delivery,
    coupon,
  } = z
    .object({
      requestId: z.uuid().optional(),
      expectedTotal: z.int().positive().optional(),
      coupon: codeSchema.optional(),
      items: lines,
      addressId: id,
      delivery: z.enum(['standard', 'express']),
      acceptedTerms: z.literal(true),
    })
    .strict()
    .parse(req.body);
  const ref = requestId
    ? db.collection('orders').doc(
        createHash('sha256')
          .update(uid + ':' + requestId)
          .digest('hex'),
      )
    : db.collection('orders').doc();
  const fingerprint = createHash('sha256')
    .update(JSON.stringify({ requested, addressId, delivery, coupon }))
    .digest('hex');
  const result = await db.runTransaction(async (t) => {
    if (requestId) {
      const prior = (await t.get(ref)).data();
      if (prior) {
        check(
          prior.uid === uid && prior.fingerprint === fingerprint,
          409,
          'Checkout request changed',
        );
        return prior;
      }
    }
    const cfg = settings.safeParse((await t.get(config)).data());
    check(cfg.success, 409, 'Merchant and tax settings required');
    const s = cfg.data;
    const personal = (await t.get(db.doc('carts/' + uid))).data()?.data;
    const address = personal?.addresses.find(
      (a: { id: string }) => a.id === addressId,
    );
    check(address, 400);
    const quantities = new Map<string, number>();
    const gifts = [];
    let packaging = 0;
    const boxes = new Map([
      ['Classic Linen Keepsake Box', [2, 29900]],
      ['Grand Botanical Hamper Box', [3, 44900]],
      ['Artisan Pinewood Crate', [4, 69900]],
    ]);
    const wraps = new Map([
      ['Natural Linen Ribbon & Eucalyptus', 0],
      ['Muted Gold Silk Tie & Wax Seal', 12000],
      ['Sage Cotton Wrap & Pressed Flowers', 9000],
    ]);
    for (const line of requested) {
      const meta = personal.savedGiftBoxes?.find(
        (g: { id: string }) => g.id === line.id,
      )?.meta;
      if (line.id.startsWith('giftbox-')) {
        const box = boxes.get(meta?.box),
          wrap = wraps.get(meta?.packaging);
        check(box && wrap !== undefined && meta.ids.length <= box[0], 400);
        packaging += (box[1] + wrap) * line.qty;
        gifts.push({
          ids: meta.ids,
          box: meta.box,
          packaging: meta.packaging,
          qty: line.qty,
          recipient: meta.recipient,
          message: meta.message,
        });
        for (const key of meta.ids)
          quantities.set(key, (quantities.get(key) ?? 0) + line.qty);
      } else quantities.set(line.id, (quantities.get(line.id) ?? 0) + line.qty);
    }
    const items = lines.parse(
      [...quantities].map(([id, qty]) => ({ id, qty })),
    );
    const docs = await t.getAll(
      ...items.flatMap((i) => [
        db.doc('products/' + i.id),
        db.doc('inventory/' + i.id),
      ]),
    );
    const snapshots = items.map((i, n) => {
      const p = docs[n * 2].data();
      check(
        p?.status === 'APPROVED' && docs[n * 2 + 1].get('available') >= i.qty,
        409,
        'Item unavailable',
      );
      const price = money.parse(p.pricePaise);
      return {
        ...i,
        artistId: id.parse(p.artistId),
        title: p.title,
        image: p.image ?? null,
        imageId: p.imageId ?? null,
        price,
        commission: portion(price * i.qty, s.commissionBps),
      };
    });
    const sellers = [...new Set(snapshots.map((i) => i.artistId))];
    const verified = await t.getAll(
      ...sellers.flatMap((a) => [
        db.doc('artistVerifications/' + a),
        db.doc('users/' + a),
      ]),
    );
    check(
      sellers.every(
        (_, n) =>
          verified[n * 2].get('approved') === true &&
          verified[n * 2 + 1].get('role') === 'artist' &&
          !verified[n * 2 + 1].get('suspended'),
      ),
      409,
      'Seller unavailable',
    );
    const subtotal =
      packaging + snapshots.reduce((sum, i) => sum + i.price * i.qty, 0);
    const shipping =
      delivery === 'standard' && subtotal >= s.freeAt ? 0 : s[delivery];
    let discount = 0;
    if (coupon) {
      const couponRef = db.doc('coupons/' + coupon);
      const c = eligible((await t.get(couponRef)).data());
      discount =
        c.type === 'Percentage'
          ? portion(subtotal, c.value * 100)
          : Math.min(subtotal, c.value * 100);
      check(
        discount < subtotal,
        409,
        'Zero-value orders require separate review',
      );
      t.update(couponRef, { used: c.used + 1 });
      t.create(db.doc('couponUsage/' + ref.id), {
        uid,
        coupon,
        discount,
        at: now(),
      });
    }
    const tax = portion(subtotal - discount, s.taxBps);
    const order = {
      uid,
      address,
      gifts,
      packaging,
      items: snapshots,
      returnPolicyVersion: 'returns-1',
      settings: s,
      delivery,
      subtotal,
      tax,
      shipping,
      coupon: coupon ?? null,
      discount,
      total: subtotal + shipping + tax - discount,
      status: 'PENDING',
      payment: 'AWAITING_PAYMENT',
      deadline: Date.now() + 900000,
    };
    check(
      expectedTotal === undefined || expectedTotal === order.total,
      409,
      'Price or delivery charge changed. Refresh your cart before ordering.',
    );
    items.forEach((i, n) => {
      const d = docs[n * 2 + 1];
      t.update(d.ref, {
        available: d.get('available') - i.qty,
        reserved: d.get('reserved') + i.qty,
      });
    });
    t.create(ref, { ...order, fingerprint, createdAt: now() });
    return order;
  });
  res.status(201).json({ ...result, id: ref.id });
});
commerce.get('/orders', async (_, res) => {
  const docs = await db
    .collection('orders')
    .where('uid', '==', res.locals.actor.uid)
    .orderBy('createdAt', 'desc')
    .limit(30)
    .get();
  res.json(
    await Promise.all(
      docs.docs.map(async (d) => ({
        ...d.data(),
        id: d.id,
        items: await Promise.all(d.get('items').map(showProduct)),
      })),
    ),
  );
});
commerce.post('/orders/:id/submissions', async (req, res) => {
  const ref = db.doc('orders/' + id.parse(req.params.id));
  const utr = paymentRef.parse(req.body?.utr);
  const sub = ref.collection('paymentSubmissions').doc();
  await db.runTransaction(async (t) => {
    const o = (await t.get(ref)).data();
    check(o && o.uid === res.locals.actor.uid);
    check(
      o.status === 'PENDING' &&
        ['AWAITING_PAYMENT', 'CORRECTION', 'REJECTED'].includes(o.payment) &&
        o.deadline > Date.now(),
      409,
      'Payment window closed or already submitted',
    );
    const claim = db.doc('utrClaims/' + utr);
    check(
      !(await t.get(claim)).exists,
      409,
      'Reference already claimed. Contact support.',
    );
    t.create(claim, { order: ref.id, submission: sub.id, verified: false });
    t.create(sub, { utr, at: now() });
    t.update(ref, { utr, submission: sub.id, payment: 'PAYMENT_UNDER_REVIEW' });
    t.create(db.collection('notifications').doc(), {
      ...delivery(),
      uid: o.uid,
      event: 'PAYMENT_UNDER_REVIEW',
      order: ref.id,
      at: now(),
    });
  });
  res.json({ submission: sub.id, payment: 'PAYMENT_UNDER_REVIEW' });
});
commerce.get('/admin/payments', async (_, res) => {
  const q = await db
    .collection('orders')
    .where('payment', 'in', ['PAYMENT_UNDER_REVIEW', 'FLAGGED', 'MISMATCH'])
    .limit(30)
    .get();
  res.json(
    q.docs.map((d) => ({
      id: d.id,
      uid: d.get('uid'),
      utr: d.get('utr'),
      submission: d.get('submission'),
      total: d.get('total'),
      payment: d.get('payment'),
      observedCredit: d.get('observedCredit'),
    })),
  );
});
commerce.post('/admin/payments/:id', async (req, res) => {
  await review(req.params.id, res.locals.actor.uid, req.body);
  res.json({ payment: req.body.action });
});
export async function review(orderId: string, admin: string, data: unknown) {
  const ref = db.doc('orders/' + id.parse(orderId));
  const { action, submission, credit, utr, checkedBank } = z
    .object({
      action: z.enum([
        'VERIFIED',
        'REJECTED',
        'CORRECTION',
        'MISMATCH',
        'FLAGGED',
      ]),
      submission: id,
      credit: z.int().nonnegative().optional(),
      utr: paymentRef.optional(),
      checkedBank: z.boolean().optional(),
    })
    .parse(data);
  await db.runTransaction(async (t) => {
    const o = (await t.get(ref)).data();
    check(o && o.submission === submission, 409, 'Stale submission');
    if (action === 'VERIFIED' && o.payment === 'VERIFIED') return;
    check(
      o.status === 'PENDING' &&
        ['PAYMENT_UNDER_REVIEW', 'FLAGGED', 'MISMATCH'].includes(o.payment),
      409,
      'Already reviewed',
    );
    const claim = db.doc('utrClaims/' + o.utr);
    const c = (await t.get(claim)).data();
    check(
      c && c.order === ref.id && c.submission === submission && !c.verified,
      409,
      'Claim conflict',
    );
    if (action === 'MISMATCH') {
      check(
        checkedBank &&
          utr === o.utr &&
          credit !== undefined &&
          credit !== o.total,
        409,
        'Enter the actual mismatched credit',
      );
      t.update(ref, { observedCredit: credit });
    }
    if (action === 'VERIFIED') {
      check(
        checkedBank && credit === o.total && utr === o.utr,
        409,
        'Bank confirmation must match',
      );
      const items = z
        .array(
          z.object({
            id,
            artistId: id,
            qty: z.int(),
            price: money,
            imageId: id.nullish(),
            image: z.string().nullish(),
            commission: z.int(),
            title: label,
          }),
        )
        .parse(o.items);
      const stocks = await t.getAll(
        ...items.map((i) => db.doc('inventory/' + i.id)),
      );
      stocks.forEach((d, n) => {
        check(d.get('reserved') >= items[n].qty, 409, 'Inventory discrepancy');
        t.update(d.ref, { reserved: d.get('reserved') - items[n].qty });
      });
      for (const artistId of new Set(items.map((i) => i.artistId))) {
        const group = items.filter((i) => i.artistId === artistId);
        const seller = db.collection('sellerOrders').doc();
        t.create(seller, {
          artistId,
          items: group,
          address: o.address,
          order: ref.id,
          status: 'CONFIRMED',
          at: now(),
        });
        t.create(db.doc('artistEarnings/' + seller.id), {
          artistId,
          order: ref.id,
          commission: group.reduce((n, i) => n + i.commission, 0),
          amount: group.reduce((n, i) => n + i.qty * i.price - i.commission, 0),
          status: 'PENDING',
          at: now(),
        });
        t.create(db.collection('notifications').doc(), {
          ...delivery(),
          uid: artistId,
          event: 'CONFIRMED',
          order: seller.id,
          at: now(),
        });
      }
      const day = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
      t.set(
        db.doc('dailySales/' + day),
        { gross: FieldValue.increment(o.total) },
        { merge: true },
      );
      t.update(claim, { verified: true });
      t.update(ref, {
        status: 'CONFIRMED',
        verifiedAt: now(),
        verifiedBy: admin,
        verifiedCredit: credit,
      });
    } else if (['REJECTED', 'CORRECTION'].includes(action)) t.delete(claim);
    t.update(ref, { payment: action });
    t.create(db.collection('auditLogs').doc(), {
      admin,
      order: ref.id,
      submission,
      action,
      credit: credit ?? null,
      at: now(),
    });
    t.create(db.collection('notifications').doc(), {
      ...delivery(),
      uid: o.uid,
      event: action,
      order: ref.id,
      at: now(),
    });
  });
}

// Only release unpaid reservations. Submitted references require reconciliation.
export async function expireReservations() {
  const due = await db
    .collection('orders')
    .where('payment', 'in', ['AWAITING_PAYMENT', 'REJECTED', 'CORRECTION'])
    .where('deadline', '<=', Date.now())
    .limit(50)
    .get();
  for (const doc of due.docs)
    await db.runTransaction(async (t) => {
      const o = (await t.get(doc.ref)).data();
      if (
        !o ||
        o.status !== 'PENDING' ||
        o.deadline > Date.now() ||
        !['AWAITING_PAYMENT', 'REJECTED', 'CORRECTION'].includes(o.payment)
      )
        return;
      const items = lines.parse(o.items);
      const stocks = await t.getAll(
        ...items.map((i) => db.doc('inventory/' + i.id)),
      );
      stocks.forEach((stock, n) => {
        const qty = items[n].qty;
        check(stock.get('reserved') >= qty, 409, 'Inventory discrepancy');
        t.update(stock.ref, {
          available: stock.get('available') + qty,
          reserved: stock.get('reserved') - qty,
        });
      });
      if (o.coupon) {
        t.update(db.doc('coupons/' + o.coupon), {
          used: FieldValue.increment(-1),
        });
        t.update(db.doc('couponUsage/' + doc.id), { releasedAt: now() });
      }
      t.update(doc.ref, {
        payment: 'EXPIRED',
        status: 'EXPIRED',
        expiredAt: now(),
      });
    });
}

commerce.get('/artist/products', async (_, res) => {
  const a = res.locals.actor;
  check(a.role === 'artist');
  const rows = await db
    .collection('products')
    .where('artistId', '==', a.uid)
    .limit(40)
    .get();
  const stocks = rows.empty
    ? []
    : await db.getAll(...rows.docs.map((d) => db.doc('inventory/' + d.id)));
  res.json(
    await Promise.all(
      rows.docs.map((d, n) =>
        showProduct({
          ...d.data(),
          id: d.id,
          stock: stocks[n].get('available'),
        }),
      ),
    ),
  );
});
commerce.patch('/artist/products/:id', async (req, res) => {
  const a = res.locals.actor;
  check(a.role === 'artist');
  const ref = db.doc('products/' + id.parse(req.params.id));
  const patch = z
    .union([
      z.object({ archive: z.literal(true) }),
      z.object({ pricePaise: money }),
    ])
    .parse(req.body);
  await db.runTransaction(async (t) => {
    check((await t.get(ref)).get('artistId') === a.uid);
    t.update(
      ref,
      'archive' in patch
        ? { status: 'ARCHIVED' }
        : { ...patch, status: 'PENDING' },
    );
  });
  res.json({ ok: true });
});
commerce.get('/admin/products', async (_, res) => {
  const rows = await db
    .collection('products')
    .where('status', '==', 'PENDING')
    .limit(40)
    .get();
  res.json(
    await Promise.all(
      rows.docs.map((d) => showProduct({ ...d.data(), id: d.id })),
    ),
  );
});
commerce.get('/artist/orders', async (_, res) => {
  const a = res.locals.actor;
  check(a.role === 'artist');
  const rows = await db
    .collection('sellerOrders')
    .where('artistId', '==', a.uid)
    .limit(30)
    .get();
  res.json(
    await Promise.all(
      rows.docs.map(async (d) => ({
        ...d.data(),
        id: d.id,
        items: await Promise.all(d.get('items').map(showProduct)),
      })),
    ),
  );
});
commerce.patch('/artist/orders/:id', async (req, res) => {
  const actor = res.locals.actor;
  check(actor.role === 'artist');
  const ref = db.doc('sellerOrders/' + id.parse(req.params.id));
  const status = z
    .enum(['Processing', 'Shipped', 'Delivered'])
    .parse(req.body?.status);
  const next: Record<string, string> = {
    CONFIRMED: 'Processing',
    Processing: 'Shipped',
    Shipped: 'Delivered',
  };
  await db.runTransaction(async (t) => {
    const row = (await t.get(ref)).data();
    check(row && row.artistId === actor.uid);
    check(next[row.status] === status, 409, 'Invalid transition');
    const parent = db.doc('orders/' + row.order);
    const order = (await t.get(parent)).data();
    check(order?.payment === 'VERIFIED');
    t.update(ref, { status });
    // Record the affected items as well as the seller group for mixed orders.
    const items = order.items.map((item: { artistId: string }) =>
      item.artistId === actor.uid ? { ...item, fulfilment: status } : item,
    );
    t.update(parent, { ['fulfilment.' + ref.id]: status, items });
    t.create(parent.collection('orderStatusHistory').doc(), {
      artistId: actor.uid,
      status,
      at: now(),
    });
    t.create(db.collection('notifications').doc(), {
      ...delivery(),
      uid: order.uid,
      event: status,
      order: row.order,
      at: now(),
    });
  });
  res.json({ status });
});
import { finance } from './finance.js';
commerce.use(finance);
function reviewDetails(profile: FirebaseFirestore.DocumentData | undefined,
                       application: FirebaseFirestore.DocumentSnapshot) {
  const file = application.get('file') ?? null;
  const artwork: string[] = application.get('artwork') ?? [];
  const description = (application.get('description') ?? profile?.bio ?? '').trim();
  const verificationStatus = profile?.verified === true ? 'Approved'
    : profile?.verified === false ? 'Rejected'
    : file && description && artwork.length ? 'Pending' : 'Incomplete';
  const version = application.updateTime;
  return {
    file, artwork, description, verificationStatus,
    revision: version ? version.seconds + '-' + version.nanoseconds : null,
  };
}

async function checkProof(t: FirebaseFirestore.Transaction, uid: string, file: string) {
  const row = (await t.get(db.doc('uploads/' + id.parse(file)))).data();
  check(row?.owner === uid && row?.purpose === 'verification' && row?.status === 'READY',
    403, 'Verification image unavailable. Submit a valid image.');
}

commerce.patch('/admin/artists/:id', async (req, res) => {
  const uid = id.parse(req.params.id);
  const approved = z.boolean().parse(req.body?.approved);
  const admin = res.locals.actor.uid;
  await db.runTransaction(async (t) => {
    const [user, profile, application] = await t.getAll(
      db.doc('users/' + uid), db.doc('artistProfiles/' + uid), db.doc('artistVerifications/' + uid),
    );
    check(user.get('role') === 'artist' && profile.exists);
    const review = reviewDetails(profile.data(), application);
    check(review.verificationStatus === 'Pending' || (!approved && review.verificationStatus === 'Approved'),
      409, 'A pending application with proof and description is required.');
    check(req.body.revision === review.revision && req.body.description === review.description,
      409, 'Application changed. Refresh and review it again.');
    if (approved) {
      for (const image of [review.file, ...review.artwork]) await checkProof(t, uid, image);
    }
    t.set(
      db.doc('artistVerifications/' + uid),
      { approved, admin, description: review.description, at: now() },
      { merge: true },
    );
    t.update(db.doc('artistProfiles/' + uid), { verified: approved });
    t.create(db.collection('notifications').doc(), {
      ...delivery(),
      uid,
      event: approved ? 'ARTIST_APPROVED' : 'ARTIST_REJECTED',
      at: now(),
    });
    t.create(db.collection('auditLogs').doc(), {
      event: 'ARTIST_REVIEW',
      admin,
      uid,
      approved,
      at: now(),
    });
  });
  res.json({ approved });
});
commerce.patch('/admin/users/:id', async (req, res) => {
  const uid = id.parse(req.params.id);
  const suspended = z.boolean().parse(req.body?.suspended);
  const ref = db.doc('users/' + uid);
  await db.runTransaction(async (t) => {
    check(['customer', 'artist'].includes((await t.get(ref)).get('role')));
    t.update(ref, { suspended });
    t.create(db.collection('auditLogs').doc(), {
      event: 'SUSPENSION',
      admin: res.locals.actor.uid,
      uid,
      suspended,
      at: now(),
    });
  });
  res.json({ suspended });
});
commerce.get('/admin/artists', async (req, res) => {
  let query = db.collection('artistProfiles').orderBy('__name__').limit(40);
  if (req.query.after) query = query.startAfter(id.parse(req.query.after));
  const rows = await query.get();
  const docs = rows.empty
    ? []
    : await db.getAll(
        ...rows.docs.map((d) => db.doc('artistVerifications/' + d.id)),
      );
  res.json(
    rows.docs.map((d, n) => ({
      id: d.id,
      ...reviewDetails(d.data(), docs[n]),
      journey: d.get('journey') ?? '',
      name: d.get('name'),
      city: d.get('city') ?? '',
      studioName: d.get('studioName') ?? d.get('name'),
    })),
  );
});
commerce.get('/admin/users', async (_, res) => {
  const rows = await db
    .collection('users')
    .where('role', '==', 'customer')
    .limit(40)
    .get();
  res.json(
    rows.docs.map((d) => ({
      id: d.id,
      name: d.get('name'),
      city: d.get('city'),
      email: d.get('email') ?? '',
      status: d.get('suspended') ? 'Suspended' : 'Active',
    })),
  );
});
commerce.get('/my-requests', async (req, res) => {
  const uid = res.locals.actor.uid;
  let query = db
    .collection('complaints')
    .where('uid', '==', uid)
    .orderBy('at', 'desc')
    .limit(30);
  if (req.query.before) {
    const cursor = await db
      .doc('complaints/' + id.parse(req.query.before))
      .get();
    check(cursor.data()?.uid === uid, 400, 'Invalid request cursor');
    query = query.startAfter(cursor);
  }
  const rows = await query.get();
  res.json(
    rows.docs.map((d) => {
      const { order, type, status, resolutionNote, itemTitle, at } = d.data();
      return {
        id: d.id,
        order,
        type,
        status,
        resolutionNote,
        itemTitle,
        created: at?.toMillis() ?? 0,
      };
    }),
  );
});
commerce.post('/orders/:id/complaints', async (req, res) => {
  const ref = db.doc('orders/' + id.parse(req.params.id));
  const uid = res.locals.actor.uid;
  const ticket = db.collection('complaints').doc();
  const data = z
    .object({
      type: z.enum([
        'Return Request',
        'Damaged Product',
        'Cancellation',
        'Missing or incorrect item',
      ]),
      itemId: id.optional(),
      attachmentId: id.optional(),
      notes: z.string().trim().min(1).max(1000),
    })
    .parse(req.body);
  if (data.attachmentId) await ownedFile(data.attachmentId, uid, 'complaint');
  await db.runTransaction(async (t) => {
    const o = (await t.get(ref)).data();
    check(o && o.uid === uid && o.payment === 'VERIFIED');
    const line = o.items.find((i: { id: string }) => i.id === data.itemId);
    check(!data.itemId || line, 400);
    t.create(ticket, {
      itemTitle: line?.title ?? null,
      uid,
      order: ref.id,
      ...data,
      status: 'OPEN',
      at: now(),
    });
  });
  res.status(201).json({ ok: true, id: ticket.id });
});
import { FieldValue, AggregateField } from 'firebase-admin/firestore';
commerce.get('/admin/reports', async (_, res) => {
  const [products, artists, orders, revenue, days, earnings] =
    await Promise.all([
      db.collection('products').count().get(),
      db.collection('artistProfiles').count().get(),
      db.collection('orders').count().get(),
      db
        .collection('orders')
        .where('payment', '==', 'VERIFIED')
        .aggregate({ gross: AggregateField.sum('total') })
        .get(),
      db
        .collection('dailySales')
        .orderBy('__name__')
        .startAt(
          new Date(Date.now() + 19800000 - 30 * 86400000)
            .toISOString()
            .slice(0, 10),
        )
        .limit(31)
        .get(),
      db
        .collection('artistEarnings')
        .aggregate({
          commission: AggregateField.sum('commission'),
          net: AggregateField.sum('amount'),
        })
        .get(),
    ]);
  res.json({
    ...earnings.data(),
    products: products.data().count,
    artists: artists.data().count,
    orders: orders.data().count,
    gross: revenue.data().gross,
    days: Object.fromEntries(days.docs.map((d) => [d.id, d.get('gross')])),
  });
});
commerce.get('/admin/orders', async (_, res) => {
  const rows = await db
    .collection('orders')
    .orderBy('createdAt', 'desc')
    .limit(30)
    .get();
  res.json(
    rows.docs.map((d) => ({
      id: d.id,
      items: d.get('items'),
      total: d.get('total'),
      payment: d.get('payment'),
      observedCredit: d.get('observedCredit'),
      status: d.get('status'),
      createdAt: d.get('createdAt'),
      address: { name: d.get('address.name') },
    })),
  );
});

const codeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9_-]{3,32}$/);
const couponSchema = z
  .object({
    code: codeSchema,
    type: z.enum(['Flat', 'Percentage']),
    value: z.int().min(1).max(100000),
    validity: z.iso.date(),
    usageLimit: z.int().min(1).max(1000000),
  })
  .refine((c) => c.type !== 'Percentage' || c.value <= 100);
function eligible(c: FirebaseFirestore.DocumentData | undefined) {
  check(
    c &&
      c.active &&
      c.used < c.usageLimit &&
      Date.parse(c.validity + 'T23:59:59.999+05:30') >= Date.now(),
    409,
    'Coupon unavailable',
  );
  return c;
}
commerce.get('/coupons/:code', async (req, res) => {
  const row = eligible(
    (await db.doc('coupons/' + codeSchema.parse(req.params.code)).get()).data(),
  );
  res.json({ code: row.code, type: row.type, value: row.value, active: true });
});
commerce.get('/admin/coupons', async (_, res) => {
  const rows = await db.collection('coupons').limit(40).get();
  res.json(rows.docs.map((d) => ({ ...d.data(), id: d.id })));
});
commerce.post('/admin/coupons', async (req, res) => {
  const data = couponSchema.parse(req.body);
  const coupon = { ...data, active: true, used: 0 };
  const b = db.batch();
  b.create(db.doc('coupons/' + data.code), coupon);
  b.create(db.collection('auditLogs').doc(), {
    uid: res.locals.actor.uid,
    event: 'COUPON_CREATED',
    code: data.code,
    at: now(),
  });
  await b.commit();
  res.status(201).json({ ...coupon, id: data.code });
});
commerce.patch('/admin/coupons/:code', async (req, res) => {
  const code = codeSchema.parse(req.params.code);
  const active = z.boolean().parse(req.body?.active);
  const b = db.batch();
  b.update(db.doc('coupons/' + code), { active });
  b.create(db.collection('auditLogs').doc(), {
    uid: res.locals.actor.uid,
    event: 'COUPON_UPDATED',
    code,
    active,
    at: now(),
  });
  await b.commit();
  res.json({ active });
});
commerce.get('/admin/settings', async (_, res) => {
  res.json((await config.get()).data() ?? null);
});
commerce.patch('/admin/settings', async (req, res) => {
  const commissionBps = z.int().min(0).max(3000).parse(req.body?.commissionBps);
  const b = db.batch();
  b.update(config, { commissionBps });
  b.create(db.collection('auditLogs').doc(), {
    uid: res.locals.actor.uid,
    event: 'COMMISSION',
    commissionBps,
    at: now(),
  });
  await b.commit();
  res.json({ commissionBps });
});
commerce.get('/artist/profile', async (_, res) => {
  const a = res.locals.actor;
  check(a.role === 'artist');
  const [profile, application] = await db.getAll(
    db.doc('artistProfiles/' + a.uid), db.doc('artistVerifications/' + a.uid),
  );
  const p = profile.data();
  const review = reviewDetails(p, application);
  res.json({
    avatar: p?.avatarId ? await imageUrl(p.avatarId) : null,
    artistName: p?.artistName ?? a.name ?? res.locals.record.name,
    studioName: p?.studioName ?? '',
    bio: p?.bio ?? '',
    journey: p?.journey ?? '',
    instagram: p?.instagram ?? '',
    email: p?.email ?? a.email,
    status: review.verificationStatus,
    description: review.description,
    proof: review.file,
    artwork: review.artwork,
  });
});
commerce.put('/artist/profile', async (req, res) => {
  const a = res.locals.actor;
  check(a.role === 'artist');
  const data = z
    .object({
      avatarId: id.optional(),
      artistName: label,
      studioName: label,
      bio: z.string().max(1000),
      journey: z.string().max(2000),
      instagram: z.string().max(100),
      email: z.email(),
    })
    .parse(req.body);
  if (data.avatarId) await ownedFile(data.avatarId, a.uid, 'portfolio');
  await db
    .doc('artistProfiles/' + a.uid)
    .set({ ...data, name: data.artistName, updatedAt: now() }, { merge: true });
  res.json({ ok: true });
});
commerce.post('/artist/verification', async (req, res) => {
  const a = res.locals.actor;
  check(a.role === 'artist');
  const { file, description, artwork } = z.object({
    file: id,
    artwork: z.array(id).min(1).max(3),
    description: z.string().trim().min(1).max(1000),
  }).parse(req.body);
  await db.runTransaction(async (t) => {
    const images = [file, ...artwork];
    check(new Set(images).size === images.length, 400, 'Use separate images for proof and artwork.');
    for (const image of images) await checkProof(t, a.uid, image);
    const ref = db.doc('artistVerifications/' + a.uid);
    const [profile, prior] = await t.getAll(db.doc('artistProfiles/' + a.uid), ref);
    check(!prior.get('approved') && profile.get('verified') !== true, 409, 'Already approved');
    t.set(ref, { file, artwork, description, approved: false, submittedAt: now() });
    t.update(db.doc('artistProfiles/' + a.uid), { verified: null });
  });
  res.json({ ok: true });
});
commerce.post('/custom-requests', async (req, res) => {
  const a = res.locals.actor;
  check(a.role === 'customer');
  const productId = id.parse(req.body?.productId);
  const product = (await db.doc('products/' + productId).get()).data();
  check(product?.status === 'APPROVED');
  const details = z.string().trim().min(1).max(1000).parse(req.body?.details);
  const ref = await db.collection('customRequests').add({
    uid: a.uid,
    customerName: res.locals.record.name,
    details,
    artistId: product.artistId,
    productTitle: product.title,
    productId,
    status: 'Pending',
    at: now(),
  });
  res.status(201).json({ id: ref.id });
});
commerce.get('/custom-requests', async (_, res) => {
  const a = res.locals.actor;
  const rows = await db
    .collection('customRequests')
    .where(a.role === 'artist' ? 'artistId' : 'uid', '==', a.uid)
    .limit(30)
    .get();
  res.json(rows.docs.map((d) => ({ ...d.data(), id: d.id })));
});
commerce.patch('/artist/requests/:id', async (req, res) => {
  const a = res.locals.actor;
  check(a.role === 'artist');
  const status = z.enum(['Accepted', 'Rejected']).parse(req.body?.status);
  const ref = db.doc('customRequests/' + id.parse(req.params.id));
  await db.runTransaction(async (t) => {
    const row = (await t.get(ref)).data();
    check(row?.artistId === a.uid && row?.status === 'Pending');
    t.update(ref, { status });
  });
  res.json({ status });
});
commerce.get('/admin/complaints', async (_, res) => {
  const rows = await db
    .collection('complaints')
    .orderBy('at', 'desc')
    .limit(40)
    .get();
  res.json(rows.docs.map((d) => ({ ...d.data(), id: d.id })));
});
commerce.patch('/admin/complaints/:id', async (req, res) => {
  const ref = db.doc('complaints/' + id.parse(req.params.id));
  const data = z
    .object({
      status: z.enum(['Resolved', 'In Review', 'Rejected']),
      resolutionNote: label,
    })
    .parse(req.body);
  await db.runTransaction(async (t) => {
    const ticket = (await t.get(ref)).data();
    check(ticket, 404, 'Request not found');
    if (
      ticket.status === data.status &&
      ticket.resolutionNote === data.resolutionNote
    )
      return;
    t.update(ref, { ...data, updatedAt: now() });
    t.create(db.collection('notifications').doc(), {
      ...delivery(),
      uid: ticket.uid,
      event: 'COMPLAINT_UPDATE',
      order: ticket.order,
      complaint: ref.id,
      status: data.status,
      at: now(),
    });
    t.create(db.collection('auditLogs').doc(), {
      uid: res.locals.actor.uid,
      event: 'COMPLAINT',
      complaint: ref.id,
      ...data,
      at: now(),
    });
  });
  res.json(data);
});
commerce.patch('/admin/categories', async (req, res) => {
  const { name, archive } = z
    .object({ name: label, archive: z.boolean() })
    .parse(req.body);
  const ref = db.doc('marketplaceSettings/categories');
  await db.runTransaction(async (t) => {
    const names = new Set<string>((await t.get(ref)).data()?.names ?? []);
    if (archive) names.delete(name);
    else names.add(name);
    check(names.size <= 100, 409, 'Category limit reached');
    t.set(ref, { names: [...names], updatedAt: now() });
    t.create(db.collection('auditLogs').doc(), {
      event: 'CATEGORY',
      name,
      archive,
      uid: res.locals.actor.uid,
      at: now(),
    });
  });
  res.json({ ok: true });
});
commerce.get('/admin/audit', async (_, res) => {
  const rows = await db
    .collection('auditLogs')
    .orderBy('at', 'desc')
    .limit(50)
    .get();
  res.json(rows.docs.map((d) => ({ ...d.data(), id: d.id })));
});
commerce.get('/admin/payments/:id/history', async (req, res) => {
  const rows = await db
    .doc('orders/' + id.parse(req.params.id))
    .collection('paymentSubmissions')
    .orderBy('at', 'desc')
    .limit(30)
    .get();
  res.json(rows.docs.map((d) => ({ ...d.data(), id: d.id })));
});
commerce.get('/admin/finance', async (_, res) => {
  const [refunds, earnings] = await Promise.all(
    ['refunds', 'artistEarnings'].map((name) =>
      db.collection(name).orderBy('at', 'desc').limit(40).get(),
    ),
  );
  res.json({
    refunds: refunds.docs.map((d) => ({ ...d.data(), id: d.id })),
    earnings: earnings.docs.map((d) => ({ ...d.data(), id: d.id })),
  });
});
