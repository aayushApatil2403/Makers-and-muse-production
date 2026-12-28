import sharp from 'sharp';
import {
  ARTIST_VERSION,
  RETURN_VERSION,
} from '../src/policies/policiesData.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { app } from './build/api.js';
import { db, auth, local } from './build/firebase.js';
import { review, expireReservations, portion } from './build/commerce.js';
assert(local);
test('integer rounding', () => assert.equal(portion(105, 1000), 11));
test('emulated account isolation and payment review', async (t) => {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  t.after(async () => {
    server.close();
    await db.terminate();
  });
  async function call(
    path,
    token,
    body,
    status = 200,
    method = body ? 'POST' : 'GET',
  ) {
    const response = await fetch(
      'http://127.0.0.1:' + server.address().port + '/api/v1/' + path,
      {
        method,
        headers: {
          Authorization: 'Bearer ' + token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      },
    );
    const data = await response.json();
    assert.equal(response.status, status, path + JSON.stringify(data));
    return data;
  }
  await call('session', 'invalid', {}, 401);
  const denied = await fetch(
    'http://127.0.0.1:8080/v1/projects/demo-mam/databases/(default)/documents/users',
  );
  assert.equal(denied.status, 403);
  async function login(n, role = 'customer') {
    const email = 'test' + n + '@example.org',
      password = 'testing-only';
    const { uid } = await auth.createUser({
      email,
      password,
      emailVerified: true,
    });
    const r = await fetch(
      'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=test',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, returnSecureToken: true }),
      },
    );
    const { idToken } = await r.json();
    await call('session', idToken, {}, 409);
    async function otp(link) {
      const base = 'http://127.0.0.1:9099';
      const request = async (operation, body) =>
        (
          await fetch(
            base +
              '/identitytoolkit.googleapis.com/v1/accounts:' +
              operation +
              '?key=test',
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(body),
            },
          )
        ).json();
      const phoneNumber = '+1650555000' + n;
      const { sessionInfo } = await request('sendVerificationCode', {
        phoneNumber,
      });
      const { verificationCodes } = await (
        await fetch(base + '/emulator/v1/projects/demo-mam/verificationCodes')
      ).json();
      const { code } = verificationCodes.find(
        (c) => c.phoneNumber === phoneNumber,
      );
      return request('signInWithPhoneNumber', {
        sessionInfo,
        code,
        idToken: link ? idToken : undefined,
      });
    }
    if (n === 2) {
      const linked = await otp(true);
      assert.equal(linked.localId, uid);
      const standalone = await otp(false);
      await call('session', standalone.idToken, {}, 403);
    }
    await call(
      'session',
      idToken,
      { name: 'Test', role: 'admin', acceptedTerms: true },
      400,
    );
    const signup = { name: 'Test', role, acceptedTerms: true };
    if (role === 'artist') {
      await call('session', idToken, signup, 422);
      assert.equal((await db.doc('users/' + uid).get()).exists, false);
      signup.artistAgreement = ARTIST_VERSION;
      signup.returnAgreement = RETURN_VERSION;
    }
    const profile = await call('session', idToken, signup);
    assert.equal(profile.phone, n === 2 ? '+16505550002' : null);
    assert.equal((await call('session', idToken, {})).role, role);
    const consent = await db
      .collection('consentRecords')
      .where('uid', '==', uid)
      .get();
    assert.equal(consent.size, 1);
    assert.ok(consent.docs[0].get('at').toMillis() > 0);
    assert.equal(
      consent.docs[0].get('artistAgreement'),
      signup.artistAgreement,
    );
    assert.equal(
      consent.docs[0].get('returnAgreement'),
      signup.returnAgreement,
    );
    return { uid, token: idToken };
  }
  const a = await login(1),
    b = await login(2);
  const artist = await login(3, 'artist');
  await call(
    'personal',
    a.token,
    {
      cart: [],
      addresses: [
        {
          id: 'home',
          name: 'A',
          city: 'Pune',
          line1: 'test',
          state: 'MH',
          phone: '9999999999',
          pincode: '411001',
        },
      ],
      wishlist: ['one'],
      followedArtists: [],
    },
    200,
    'PUT',
  );
  assert.equal(await call('personal', b.token), null);
  for (const i of ['one', 'two']) {
    await db.doc('users/' + i).set({ role: 'artist' });
    await db.doc('artistVerifications/' + i).set({ approved: true });
    await db.doc('products/' + i).set({
      artistId: i === 'one' ? artist.uid : i,
      status: 'APPROVED',
      title: i,
      pricePaise: 1000,
    });
    await db.doc('inventory/' + i).set({ available: 5, reserved: 0 });
  }
  const publicItems = await call('products', a.token);
  assert.equal(publicItems.find(p => p.id === 'one').inStock, true);
  assert.ok(publicItems.every(p => !('available' in p)));
  await db.doc('artistVerifications/' + artist.uid).set({ approved: true });
  await db.doc('marketplaceSettings/checkout').set({
    upi: 'test-only',
    merchant: 'test',
    qr: 'https://example.invalid/test',
    taxBps: 0,
    commissionBps: 1000,
    standard: 5000,
    express: 10000,
    freeAt: 400000,
  });
  const order = (coupon, requestId, expectedTotal, status = 201) =>
    call(
      'orders',
      a.token,
      {
        coupon,
        requestId,
        expectedTotal,
        addressId: 'home',
        acceptedTerms: true,
        delivery: 'standard',
        items: [
          { id: 'one', qty: 1 },
          { id: 'two', qty: 2 },
        ],
      },
      status,
    );
  const chat = await call('conversations', a.token, { artistId: 'one' }, 201);
  await call('conversations/' + chat.id + '/messages', a.token, {
    text: 'Hello',
  });
  await call('conversations/' + chat.id + '/messages', b.token, undefined, 403);
  await call('uploads', a.token, {}, 400);
  const base = 'http://127.0.0.1:' + server.address().port + '/api/v1/';
  const png = await sharp({
    create: { width: 3, height: 3, channels: 3, background: 'red' },
  })
    .png()
    .toBuffer();
  const file = await call('uploads', a.token, {
    type: 'image/png',
    purpose: 'complaint',
    size: png.length,
  });
  const filePath = 'uploads/' + file.id;
  const upload = await fetch(base + filePath + '/local', {
    method: 'PUT',
    body: png,
    headers: {
      Authorization: 'Bearer ' + a.token,
      'Content-Type': 'image/png',
    },
  });
  assert.equal(upload.status, 200);
  await call(filePath + '/finish', a.token, {});
  assert.match((await call(filePath, a.token)).url, /^data:image\/webp/);
  await call(filePath, b.token, undefined, 403);
  const thread = await call(
    'conversations',
    a.token,
    { artistId: artist.uid },
    201,
  );
  const messages = 'conversations/' + thread.id + '/messages';
  const msg = await call(messages, a.token, { text: 'Checking history' });
  const stream = await fetch(base + 'conversations/live', {
    headers: { Authorization: 'Bearer ' + artist.token },
    signal: AbortSignal.timeout(8000),
  });
  const reader = stream.body.getReader();
  let event = '';
  try {
    while (!event.includes('\n\n')) {
      const { done, value } = await reader.read();
      assert.ok(!done);
      event += new TextDecoder().decode(value);
    }
  } finally {
    await reader.cancel();
  }
  assert.equal(JSON.parse(event.slice(6))[0].unreadCount, 1);
  assert.equal((await call(messages, artist.token))[0].id, msg.id);
  await call(messages + '/read', artist.token, { lastId: msg.id });
  assert.equal((await call('conversations', artist.token))[0].unreadCount, 0);
  const pricing = await call('pricing', a.token);
  assert.equal(pricing.standard, 5000);
  assert.equal(pricing.upi, undefined);
  const attempt = crypto.randomUUID();
  await order(undefined, attempt, 7999, 409);
  const first = await order(undefined, attempt, 8000),
    second = await order();
  assert.equal((await order(undefined, attempt, 8000)).id, first.id);
  assert.equal(first.total, 8000);
  const path = 'orders/' + first.id + '/submissions';
  const utr = '123456789012';
  await call(path, b.token, { utr }, 403);
  await call(path, a.token, { utr: 'bad' }, 400);
  const { submission } = await call(path, a.token, { utr });
  await call('orders/' + second.id + '/submissions', a.token, { utr }, 409);
  await call('admin/payments/' + first.id, a.token, {}, 403);
  await call('artist/orders', b.token, undefined, 403);
  assert.equal((await db.collection('sellerOrders').get()).size, 0);
  const approval = {
    action: 'VERIFIED',
    submission,
    checkedBank: true,
    credit: first.total,
    utr,
  };
  await assert.rejects(
    review(first.id, 'reviewer', { ...approval, credit: 1 }),
  );
  await Promise.all([
    review(first.id, 'reviewer', approval),
    review(first.id, 'other', approval),
  ]);
  assert.equal((await db.collection('sellerOrders').get()).size, 2);
  assert.equal((await db.collection('artistEarnings').get()).size, 2);
  assert.equal((await db.collection('auditLogs').get()).size, 1);
  assert.equal(first.returnPolicyVersion, RETURN_VERSION);
  const [group] = await call('artist/orders', artist.token);
  assert.equal(group.items.length, 1);
  for (const status of ['Processing', 'Shipped', 'Delivered']) {
    await call(
      'artist/orders/' + group.id,
      artist.token,
      { status },
      200,
      'PATCH',
    );
  }
  const tracked = (await call('orders', a.token)).find(
    (o) => o.id === first.id,
  );
  assert.equal(
    tracked.items.find((i) => i.id === 'one').fulfilment,
    'Delivered',
  );
  assert.equal(tracked.items.find((i) => i.id === 'two').fulfilment, undefined);
  const claim = { type: 'Return Request', itemId: 'one', notes: 'Wrong size' };
  const help = 'orders/' + first.id + '/complaints';
  await call(help, b.token, claim, 403);
  await call('orders/' + second.id + '/complaints', a.token, claim, 403);
  await call(help, a.token, { ...claim, itemId: 'unknown' }, 400);
  await call(help, a.token, { ...claim, notes: ' ' }, 400);
  const ticket = await call(help, a.token, claim, 201);
  assert.deepEqual(await call('my-requests', b.token), []);
  const [request] = await call('my-requests', a.token);
  assert.equal(request.id, ticket.id);
  assert.equal(request.itemTitle, 'one');
  assert.equal(request.status, 'OPEN');
  await call(
    'admin/complaints/' + ticket.id,
    a.token,
    { status: 'Resolved', resolutionNote: 'Done' },
    403,
    'PATCH',
  );
  await call(
    help,
    a.token,
    {
      type: 'Missing or incorrect item',
      notes: 'Please check the whole order',
    },
    201,
  );
  assert.equal((await call('my-requests', a.token))[0].itemTitle, null);
  assert.equal((await db.collection('refunds').get()).size, 0);
  assert.equal(
    (await db.doc('orders/' + first.id).get()).get('payment'),
    'VERIFIED',
  );
  const reference = '123456789013';
  const correction = await call(
    'orders/' + second.id + '/submissions',
    a.token,
    { utr: reference },
  );
  await review(second.id, 'reviewer', {
    action: 'CORRECTION',
    submission: correction.submission,
  });
  const retry = await call('orders/' + second.id + '/submissions', a.token, {
    utr: reference,
  });
  await review(second.id, 'reviewer', {
    action: 'REJECTED',
    submission: retry.submission,
  });
  await db.doc('orders/' + second.id).update({ deadline: 0 });
  await expireReservations();
  assert.equal((await db.doc('inventory/two').get()).get('available'), 3);
  assert.equal((await db.doc('inventory/two').get()).get('reserved'), 0);
  await db.doc('coupons/SAVE10').set({
    active: true,
    type: 'Percentage',
    value: 10,
    validity: '2099-01-01',
    usageLimit: 1,
    used: 0,
  });
  const discounted = await order('SAVE10');
  assert.equal(discounted.total, 7700);
  assert.equal((await db.doc('coupons/SAVE10').get()).get('used'), 1);
  await db.doc('orders/' + discounted.id).update({ deadline: 0 });
  await expireReservations();
  assert.equal((await db.doc('coupons/SAVE10').get()).get('used'), 0);
  const cart = await call('personal', a.token);
  cart.cart = [{ id: 'one', qty: 2 }];
  cart.moodboards = [
    {
      id: 'board',
      title: 'Test',
      items: [
        {
          id: 'one',
          title: 'One',
          image: '/assets/products/test.jpg',
          type: 'product',
        },
      ],
    },
  ];
  cart.savedGiftBoxes = [
    {
      id: 'giftbox-1',
      isGiftBox: true,
      title: 'test',
      price: 1,
      image: '/assets/products/gift-box.jpg',
      meta: {
        ids: ['one', 'two'],
        items: ['one', 'two'],
        box: 'Classic Linen Keepsake Box',
        packaging: 'Natural Linen Ribbon & Eucalyptus',
        recipient: 'Test',
        message: 'Test',
      },
    },
  ];
  await call('personal', a.token, cart, 200, 'PUT');
  assert.deepEqual(await call('personal', a.token), cart);
  const gift = await call(
    'orders',
    a.token,
    {
      items: [{ id: 'giftbox-1', qty: 1 }],
      delivery: 'standard',
      acceptedTerms: true,
      addressId: 'home',
    },
    201,
  );
  assert.equal(gift.total, 36900);
  assert.equal((await call('orders', a.token)).length, 4);
  const refund = { order: first.id, amount: 4001, reason: 'test' };
  await call('refunds', b.token, refund, 403);
  const payout = await call('refunds', a.token, refund, 201);
  await call('refunds', a.token, refund, 409);
  await call('admin/refunds/test', a.token, {}, 403);
  await db.doc('users/' + b.uid).update({ role: 'artist' });
  const product = {
    title: 'Test',
    description: 'Art',
    category: 'Test',
    pricePaise: 30000,
    stock: 3,
    image: '/assets/products/test.jpg',
  };
  await call('products', b.token, product, 403);
  await db.doc('artistVerifications/' + b.uid).set({ approved: true });
  const listing = await call('products', b.token, product, 201);
  assert.equal((await call('artist/products', b.token)).length, 1);
  await call('artist/products/one', b.token, { archive: true }, 403, 'PATCH');
  await call(
    'admin/products/' + listing.id,
    b.token,
    { status: 'APPROVED' },
    403,
    'PATCH',
  );
  assert.equal(
    (await call('products', a.token)).some((p) => p.id === listing.id),
    false,
  );
  await db
    .doc('users/' + b.uid)
    .update({ role: 'admin', permissions: ['payments'] });
  await call('admin/payments', b.token, undefined, 403);
  // Simulate the MFA claim only. Keep token validation, permissions and storage real.
  const verify = auth.verifyIdToken.bind(auth);
  const claims = t.mock.method(auth, 'verifyIdToken', async (...args) => {
    const decoded = await verify(...args);
    return decoded.uid === b.uid
      ? {
          ...decoded,
          admin: true,
          firebase: { ...decoded.firebase, sign_in_second_factor: 'totp' },
        }
      : decoded;
  });
  const reviewPath = 'admin/complaints/' + ticket.id;
  const reply = {
    status: 'In Review',
    resolutionNote: 'We are checking your print.',
  };
  await call(reviewPath, b.token, reply, 403, 'PATCH');
  await db.doc('users/' + b.uid).update({ permissions: ['complaints'] });
  await call(reviewPath, b.token, reply, 200, 'PATCH');
  await call(reviewPath, b.token, reply, 200, 'PATCH');
  const updated = (await call('my-requests', a.token)).find(
    (r) => r.id === ticket.id,
  );
  assert.equal(updated.resolutionNote, reply.resolutionNote);
  assert.equal(updated.status, reply.status);
  assert.equal(
    (await db.collection('auditLogs').where('complaint', '==', ticket.id).get())
      .size,
    1,
  );
  assert.equal(
    (
      await db
        .collection('notifications')
        .where('complaint', '==', ticket.id)
        .get()
    ).size,
    1,
  );
  await db.doc('users/' + b.uid).update({
    permissions: [
      'finance',
      'refunds',
      'settlements',
      'files:complaint',
      'reports',
    ],
  });
  await call(filePath, b.token);
  assert.equal((await call('admin/reports', b.token)).gross, first.total);
  const reversal = 'admin/refunds/' + payout.id;
  await call(reversal, b.token, { action: 'APPROVE', amount: 4001 });
  await call(reversal, b.token, {
    action: 'CONFIRM',
    amount: 4001,
    reference: 'TESTREFUND1',
  });
  const reconcile = 'admin/finance/' + payout.id + '/reconcile';
  const allocation = {
    marketplace: 3901,
    deductions: [{ earning: group.id, amount: 100 }],
    note: 'Emulated bank reconciliation',
  };
  await call(reconcile, b.token, { ...allocation, marketplace: 3900 }, 409);
  await call(reconcile, b.token, allocation);
  await call(reconcile, b.token, allocation, 409);
  const transfer = 'admin/settlements/' + group.id;
  const amount = (await db.doc('artistEarnings/' + group.id).get()).get(
    'amount',
  );
  await call(transfer, b.token, { amount, action: 'APPROVE' });
  for (let i = 0; i < 2; i++)
    await call(transfer, b.token, {
      amount,
      action: 'CONFIRM',
      reference: 'TESTSELLER1',
    });
  const report = await call('admin/finance/' + first.id, b.token);
  assert.equal(report.paid, amount);
  assert.equal(report.refunded, 4001);
  assert.equal(report.cashAfterTransfers, first.total - 4001 - amount);
  // Registration alone does not put an artist in the review queue.
  {
    const applicant = await login(4, 'artist');
    const path = 'admin/artists/' + applicant.uid;
    const file = 'studioProof';
    const artwork = ['painting'];
    const description = 'I make hand-thrown stoneware.';
    await db.doc('users/' + b.uid).update({ permissions: ['artists', 'files:verification'] });
    const profile = () => call('artist/profile', applicant.token);
    const row = async () => (await call('admin/artists', b.token)).find(r => r.id === applicant.uid);
    assert.equal((await profile()).status, 'Incomplete');
    await call(path, b.token, { approved: true }, 409, 'PATCH');
    await call('artist/verification', applicant.token, { file, artwork, description: ' ' }, 400);
    await call('artist/verification', applicant.token, { file, artwork, description }, 403);
    await call('artist/verification', applicant.token, { file, description }, 400);
    await call('artist/verification', applicant.token, { file, artwork: [file], description }, 400);
    await db.doc('uploads/painting').set({ owner: applicant.uid, purpose: 'verification', status: 'READY' });
    await db.doc('uploads/' + file).set({ owner: applicant.uid, purpose: 'verification', status: 'READY' });
    await call('artist/verification', applicant.token, { file, artwork, description });
    const initialReview = await row();
    assert.deepEqual(initialReview.artwork, artwork);
    assert.equal(initialReview.description, description);
    assert.equal(initialReview.verificationStatus, 'Pending');
    await call(path, applicant.token, { ...initialReview, approved: true }, 403, 'PATCH');
    await call(path, b.token, { ...initialReview, approved: false }, 200, 'PATCH');
    assert.equal((await profile()).status, 'Rejected');
    await call('artist/verification', applicant.token, { file, artwork, description: description + ' Handmade.' });
    await call(path, b.token, { ...initialReview, approved: true }, 409, 'PATCH');
    const updatedReview = await row();
    await call(path, b.token, { ...updatedReview, approved: true }, 200, 'PATCH');
    assert.equal((await profile()).status, 'Approved');
    await call(path, b.token, { ...updatedReview, approved: true }, 409, 'PATCH');
    const publicArtist = (await call('artists', a.token)).find(r => r.id === applicant.uid);
    assert.ok(publicArtist && !publicArtist.description && !publicArtist.file && !publicArtist.artwork);
  }
  claims.mock.restore();
  await db.doc('users/' + b.uid).update({ role: 'customer', suspended: true });
  await call('personal', b.token, undefined, 403);
});
