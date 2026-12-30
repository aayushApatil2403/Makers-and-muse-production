import { googleOperator } from './operator.js';
import { notifications } from './notifications.js';
import { storage, imageUrl, showProduct } from './storage.js';
import { messages } from './messages.js';
import express, { type ErrorRequestHandler } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { db, auth, origin, now, check, label, id } from './firebase.js';
import { commerce } from './commerce.js';

export const app = express();
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 'loopback');
app.use(
  helmet(),
  cors({ origin }),
  rateLimit({ windowMs: 60000, limit: 120 }),
  express.json({ limit: '32kb' }),
);
const api = express.Router();
app.use('/api/v1', api);
api.get('/health', (_, res) => res.json({ ok: true }));
api.get('/pricing', async (_, res) => {
  const row = (await db.doc('marketplaceSettings/checkout').get()).data();
  if (!row) return res.json(null);
  const { standard, express, freeAt, taxBps } = row;
  res.json({ standard, express, freeAt, taxBps });
});
api.get('/categories', async (_, res) => {
  res.set('Cache-Control', 'private, max-age=60, must-revalidate');
  res.json(
    (await db.doc('marketplaceSettings/categories').get()).data()?.names ?? [],
  );
});
api.get('/artists', async (_, res) => {
  const rows = await db
    .collection('artistProfiles')
    .where('verified', '==', true)
    .limit(40)
    .get();
  res.json(
    await Promise.all(
      rows.docs.map(async (d) => ({
        id: d.id,
        avatar: d.get('avatarId') ? await imageUrl(d.get('avatarId')) : null,
        name: d.get('name'),
        bio: d.get('bio') ?? '',
        journey: d.get('journey') ?? '',
        social: { instagram: d.get('instagram') ?? '' },
        city: d.get('city') ?? '',
        studioName: d.get('studioName') ?? d.get('name'),
        verified: true,
      })),
    ),
  );
});
api.get('/products', async (req, res) => {
  let q = db
    .collection('products')
    .where('status', '==', 'APPROVED')
    .orderBy('__name__')
    .limit(40);
  if (req.query.after) q = q.startAfter(id.parse(req.query.after));
  const rows = await q.get();
  const inventory = rows.empty ? [] : await db.getAll(
    ...rows.docs.map(d => db.doc('inventory/' + d.id)),
    { fieldMask: ['available'] },
  );
  res.set('Cache-Control', 'private, max-age=15, must-revalidate');
  res.json(
    await Promise.all(
      rows.docs.map((d, i) => showProduct({
        ...d.data(), id: d.id, inStock: inventory[i].get('available') > 0,
      })),
    ),
  );
});
api.use(async (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  const token = req.get('Authorization')?.match(/^Bearer (\S+)$/)?.[1];
  check(token, 401);
  const identity = await auth.verifyIdToken(token, true).catch(() => null);
  check(identity, 401);
  check(
    ['password', 'google.com'].includes(identity.firebase.sign_in_provider),
  );
  const account = await auth.getUser(identity.uid);
  check(
    !account.disabled &&
      account.email &&
      account.emailVerified &&
      identity.email_verified,
    403,
    'Verify your email and refresh.',
  );
  const ref = db.collection('users').doc(identity.uid);
  const record = (await ref.get()).data();
  check(!record?.suspended);
  const operator = record?.authMode === 'google-totp';
  const phone = operator ? null : account.phoneNumber ?? null;
  if (operator) {
    check(googleOperator(identity, account, record) && record?.phone === null);
  } else {
    // Only ordinary marketplace accounts can register without a linked phone.
    if (!record) {
      check(!identity.operatorSetup && !account.customClaims?.operatorSetup);
      check(!identity.admin && !account.customClaims?.admin);
    }
    if (phone !== null || record?.role === 'admin') {
      check(phone && account.providerData.some(p => p.providerId === 'phone' && p.uid === phone));
    }
    if (record?.role === 'admin')
      check(identity.admin === true && identity.firebase.sign_in_second_factor === 'totp');
  }
  res.locals.expires = identity.exp * 1000;
  res.locals.actor = {
    uid: identity.uid,
    email: account.email,
    phone,
    role: record?.role,
    permissions: record?.permissions ?? [],
  };
  res.locals.record = record;
  if (req.method === 'POST' && req.path === '/session') return next();
  check(record && record.phone === phone, 403, 'Finish account setup.');
  next();
});
api.post('/session', async (req, res) => {
  const input = z
    .object({
      role: z.enum(['customer', 'artist']).optional(),
      name: label.optional(),
      acceptedTerms: z.literal(true).optional(),
      artistAgreement: z.literal('artist-1').optional(),
      returnAgreement: z.literal('returns-1').optional(),
      marketingConsent: z.boolean().optional(),
    })
    .strict()
    .parse(req.body);
  const { uid, email, phone } = res.locals.actor;
  const ref = db.collection('users').doc(uid);
  let record = res.locals.record;
  if (!record) {
    check(
      input.acceptedTerms && input.role && input.name,
      409,
      'Complete registration',
    );
    if (input.role === 'artist') {
      check(
        input.artistAgreement && input.returnAgreement,
        422,
        'Accept the Artist Agreement and return policy to continue.',
      );
    }
    record = {
      email,
      role: input.role,
      name: input.name,
      phone,
      city: 'India',
    };
    const batch = db.batch();
    batch.create(ref, { ...record, createdAt: now() });
    batch.create(db.collection('consentRecords').doc(), {
      uid,
      terms: true,
      termsVersion: 'terms-1',
      privacyVersion: 'privacy-1',
      role: input.role,
      ...(input.role === 'artist'
        ? {
            artistAgreement: input.artistAgreement,
            returnAgreement: input.returnAgreement,
          }
        : {}),
      marketing: input.marketingConsent ?? false,
      at: now(),
    });
    batch.create(db.collection(input.role + 'Profiles').doc(uid), {
      name: input.name,
      createdAt: now(),
    });
    await batch.commit();
  } else if (record.phone !== phone)
    await ref.update({ phone, updatedAt: now() });
  res.json({
    id: uid,
    email,
    phone,
    role: record.role,
    permissions: record.permissions ?? [],
    name: record.name,
    city: record.city,
    initials: record.name
      .split(/\s+/)
      .map((s: string) => s[0])
      .join('')
      .slice(0, 2)
      .toUpperCase(),
  });
});
api.patch('/profile', async (req, res) => {
  const data = z.object({ name: label, city: label }).strict().parse(req.body);
  const { uid, role } = res.locals.actor;
  const b = db.batch();
  b.update(db.doc('users/' + uid), data);
  if (role !== 'admin')
    b.set(db.doc(role + 'Profiles/' + uid), data, { merge: true });
  await b.commit();
  res.json(data);
});
api.post('/deletion-request', async (_, res) => {
  await db
    .doc('users/' + res.locals.actor.uid)
    .update({ deletionRequestedAt: now() });
  res.sendStatus(202);
});
const address = z.object({
  id,
  name: label,
  phone: z.string().regex(/^\d{10}$/),
  line1: label,
  city: label,
  state: label,
  pincode: z.string().regex(/^\d{6}$/),
});
const pin = z.object({
  id,
  title: label,
  image: z
    .string()
    .max(1024)
    .regex(/^(https:\/\/|\/assets\/)/),
  type: z.enum(['product', 'inspiration']),
});
const gift = z.object({
  id,
  title: label,
  isGiftBox: z.literal(true),
  price: z.number().nonnegative(),
  image: z.literal('/assets/products/gift-box.jpg'),
  meta: z.object({
    box: label,
    packaging: label,
    items: z.array(label).max(4),
    ids: z.array(id).min(1).max(4),
    recipient: z.string().max(120),
    message: z.string().max(1000),
  }),
});
const personal = z
  .object({
    moodboards: z
      .array(z.object({ id, title: label, items: z.array(pin).max(40) }))
      .max(20)
      .default([]),
    savedGiftBoxes: z.array(gift).max(20).default([]),
    cart: z
      .array(z.object({ id, qty: z.number().int().min(1).max(50) }))
      .max(30),
    wishlist: z.array(id).max(200),
    followedArtists: z.array(id).max(200),
    addresses: z.array(address).max(15),
  })
  .strict();
api.get('/personal', async (_, res) => {
  res.json(
    (await db.doc('carts/' + res.locals.actor.uid).get()).data()?.data ?? null,
  );
});
api.put('/personal', async (req, res) => {
  await db
    .doc('carts/' + res.locals.actor.uid)
    .set({ data: personal.parse(req.body), updatedAt: now() });
  res.json({ ok: true });
});
api.get('/export', async (_, res) => {
  const { uid, email, phone } = res.locals.actor;
  const refs = ['users', 'carts', 'customerProfiles', 'artistProfiles'].map(
    (name) => db.doc(name + '/' + uid),
  );
  const docs = await db.getAll(...refs);
  const orders = await db
    .collection('orders')
    .where('uid', '==', uid)
    .limit(100)
    .get();
  res.json({
    email,
    phone,
    profile: docs[0].data()?.name,
    personal: docs[1].data()?.data,
    customer: docs[2].data(),
    artist: docs[3].data(),
    orders: orders.docs.map((d) => ({ ...d.data(), id: d.id })),
  });
});
api.use('/uploads', storage);
api.use(messages);
api.use(notifications);
api.use(commerce);
const errors: ErrorRequestHandler = (err, req, res, next) => {
  const status = err instanceof z.ZodError ? 400 : (err.status ?? 500);
  res.status(status).json({
    error:
      status === 400
        ? 'Invalid input'
        : status >= 500
          ? 'Service unavailable'
          : err.message,
  });
};
app.use(errors);
