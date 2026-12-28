import test from 'node:test';
import assert from 'node:assert/strict';
import { googleOperator } from './build/operator.js';

function fixture() {
  const email = 'operator@example.org';
  return [
    {
      uid: 'demo',
      email,
      email_verified: true,
      admin: true,
      auth_time: 101,
      firebase: {
        sign_in_provider: 'google.com',
        sign_in_second_factor: 'totp',
        second_factor_identifier: 'enrolled',
      },
    },
    {
      uid: 'demo',
      email,
      emailVerified: true,
      customClaims: { admin: true },
      providerData: [{ providerId: 'google.com', uid: 'google-id', email }],
      multiFactor: { enrolledFactors: [{ factorId: 'totp', uid: 'enrolled' }] },
    },
    {
      role: 'admin',
      email,
      authMode: 'google-totp',
      googleUid: 'google-id',
      factorUid: 'enrolled',
      grantedAtSeconds: 100,
      permissions: ['chat'],
    },
  ];
}
test('approved Google operator can sign in with the enrolled TOTP without SMS', () => {
  assert.equal(googleOperator(...fixture()), true);
});
for (const [name, mutate] of Object.entries({
  'setup only': (t) => {
    delete t.admin;
    t.operatorSetup = { expires: Date.now() + 10000 };
  },
  'missing profile': (_, __, p) => {
    delete p.role;
  },
  customer: (_, __, p) => {
    p.role = 'customer';
  },
  artist: (_, __, p) => {
    p.role = 'artist';
  },
  'legacy admin': (_, __, p) => {
    delete p.authMode;
  },
  'unverified email': (t) => {
    t.email_verified = false;
  },
  'different email': (t) => {
    t.email = 'other@example.org';
  },
  'different Google identity': (_, a) => {
    a.providerData[0].uid = 'other';
  },
  'password login': (t) => {
    t.firebase.sign_in_provider = 'password';
  },
  'no second factor': (t) => {
    delete t.firebase.sign_in_second_factor;
  },
  'other factor': (t) => {
    t.firebase.second_factor_identifier = 'other';
  },
  'factor removed': (_, a) => {
    a.multiFactor = undefined;
  },
  'revoked claim': (_, a) => {
    a.customClaims = {};
  },
  'stale session': (t) => {
    t.auth_time = 100;
  },
  suspension: (_, __, p) => {
    p.suspended = true;
  },
  disabled: (_, a) => {
    a.disabled = true;
  },
}))
  test('operator denied for ' + name, () => {
    const args = fixture();
    mutate(...args);
    assert.equal(googleOperator(...args), false);
  });
