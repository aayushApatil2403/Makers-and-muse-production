// Operator-only maintenance tool. No default grants and no automatic execution.
import { auth, db, local, now } from './build/firebase.js';
const [uid, operator, approval, ...permissions] = process.argv.slice(2);
const allowed = [
  'products',
  'users',
  'artists',
  'chat',
  'orders',
  'payments',
  'reports',
  'finance',
  'refunds',
  'settlements',
  'complaints',
  'settings',
  'audit',
  'categories',
  'coupons',
  'files:verification',
  'files:complaint',
];
if (
  local ||
  process.env.MAM_PROVISION_PROJECT !== process.env.FIREBASE_PROJECT_ID ||
  !uid ||
  !operator ||
  !approval ||
  !permissions.length ||
  permissions.some((p) => !allowed.includes(p))
)
  throw Error(
    'Explicit project, UID, operator, approval ID and valid permissions required',
  );
const account = await auth.getUser(uid);
if (
  account.disabled ||
  !account.emailVerified ||
  !account.phoneNumber ||
  !account.multiFactor?.enrolledFactors.some((f) => f.factorId === 'totp')
)
  throw Error('Verified email, phone and TOTP required');
const ref = db.collection('users').doc(uid);
await db.runTransaction(async (t) => {
  const row = (await t.get(ref)).data();
  if (
    !row ||
    row.suspended ||
    row.role !== 'customer' ||
    row.phone !== account.phoneNumber
  )
    throw Error('Use a dedicated verified customer account');
  t.update(ref, { role: 'admin', permissions });
  t.create(db.collection('auditLogs').doc(), {
    event: 'ADMIN_GRANT',
    uid,
    operator,
    approval,
    permissions,
    at: now(),
  });
});
await auth.setCustomUserClaims(uid, { ...account.customClaims, admin: true });
await auth.revokeRefreshTokens(uid);
