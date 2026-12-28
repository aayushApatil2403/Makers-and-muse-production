import test from 'node:test';
import assert from 'node:assert/strict';
import { app } from './build/api.js';
import { auth, db, local } from './build/firebase.js';
import {
  ARTIST_VERSION,
  RETURN_VERSION,
  POLICIES_INDEX,
  POLICIES_CONTENT,
} from '../src/policies/policiesData.js';
assert(local);
test('All ten help pages have content', () => {
  assert.equal(POLICIES_INDEX.length, 10);
  for (const p of POLICIES_INDEX)
    assert.ok(POLICIES_CONTENT[p.slug].sections.length);
});
test('Registration consent and order help with local Firebase doubles', async (t) => {
  const phone = null;
  let verified = false;
  const seen = [];
  let record;
  let owner = 'buyer';
  const add = (r, data) => seen.push(data);
  t.mock.method(auth, 'verifyIdToken', async () => ({
    uid: 'buyer',
    email_verified: true,
    firebase: { sign_in_provider: 'google.com' },
  }));
  t.mock.method(auth, 'getUser', async () => ({
    email: 'test@example.org',
    emailVerified: verified,
    providerData: [{ providerId: 'google.com' }],
  }));
  t.mock.method(db, 'collection', () => ({
    doc: () => ({ id: 'ticket1', get: async () => ({ data: () => record }) }),
  }));
  t.mock.method(db, 'batch', () => ({ create: add, commit: async () => {} }));
  t.mock.method(db, 'runTransaction', async (fn) =>
    fn({
      get: async () => ({
        data: () => ({
          uid: owner,
          payment: 'VERIFIED',
          items: [{ id: 'art123', title: 'Print' }],
        }),
      }),
      create: add,
    }),
  );
  const server = app.listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  t.after(() => server.close());
  async function post(path, body, status) {
    const res = await fetch(
      'http://127.0.0.1:' + server.address().port + '/api/v1/' + path,
      {
        method: 'POST',
        headers: {
          Authorization: 'Bearer example',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      },
    );
    const json = await res.json();
    assert.equal(res.status, status, JSON.stringify(json));
    return json;
  }
  const form = { name: 'Asha', role: 'artist', acceptedTerms: true };
  await post('session', form, 403);
  verified = true;
  record = { role: 'admin', phone: null };
  await post('session', {}, 403);
  record = undefined;
  await post('session', form, 422);
  await post('session', { ...form, artistAgreement: ARTIST_VERSION }, 422);
  await post(
    'session',
    { ...form, artistAgreement: 'old', returnAgreement: RETURN_VERSION },
    400,
  );
  assert.equal(seen.length, 0);
  await post(
    'session',
    {
      ...form,
      artistAgreement: ARTIST_VERSION,
      returnAgreement: RETURN_VERSION,
    },
    200,
  );
  assert.equal(seen[1].artistAgreement, ARTIST_VERSION);
  assert.equal(seen[1].returnAgreement, RETURN_VERSION);
  await post('session', { ...form, role: 'customer' }, 200);
  assert.equal(seen[4].artistAgreement, undefined);
  record = { role: 'customer', phone };
  const claim = {
    type: 'Return Request',
    notes: 'Wrong size',
    itemId: 'art123',
  };
  const path = 'orders/order123/complaints';
  await post(path, { ...claim, itemId: 'fake123' }, 400);
  owner = 'other';
  await post(path, claim, 403);
  owner = 'buyer';
  assert.equal((await post(path, claim, 201)).id, 'ticket1');
  assert.equal(seen.at(-1).itemTitle, 'Print');
});
