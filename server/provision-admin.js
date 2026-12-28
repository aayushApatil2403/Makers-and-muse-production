// Operator-only maintenance tool. No default grants and no automatic execution.
import { auth, db, local, now } from './build/firebase.js';
const args = process.argv.slice(2);
const mode = ['--invite-google', '--grant-google'].includes(args[0])
  ? args.shift()
  : null;
const [uid, operator, approval, ...permissions] = args;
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
  !/^[A-Za-z0-9_-]{1,128}$/.test(uid) ||
  !operator ||
  !approval ||
  (mode === '--invite-google'
    ? permissions.length !== 0
    : !permissions.length) ||
  permissions.some((p) => !allowed.includes(p))
)
  throw Error(
    'Explicit project, UID, operator, approval ID and valid permissions required',
  );
const account = await auth.getUser(uid);
if (mode) {
  const email = process.env.MAM_OPERATOR_EMAIL;
  const google = account.providerData.find(
    (p) => p.providerId === 'google.com',
  );
  const factors = account.multiFactor?.enrolledFactors ?? [];
  const ref = db.collection('users').doc(uid);
  if (
    !email ||
    account.disabled ||
    !account.emailVerified ||
    account.email !== email ||
    !google?.uid ||
    google.email !== email ||
    account.phoneNumber ||
    account.providerData.length !== 1 ||
    account.customClaims?.admin ||
    (await ref.get()).exists
  )
    throw Error(
      'A dedicated verified Google account without an existing profile is required',
    );
  const audit = { uid, operator, approval, at: now() };
  if (mode === '--invite-google') {
    if (factors.length)
      throw Error('Review existing factors before enrollment');
    const operatorSetup = {
      email,
      googleUid: google.uid,
      expires: Date.now() + 3600000,
    };
    await db
      .collection('auditLogs')
      .add({ ...audit, event: 'ADMIN_SETUP_INVITE' });
    await auth.setCustomUserClaims(uid, {
      ...account.customClaims,
      operatorSetup,
    });
    await auth.revokeRefreshTokens(uid);
    console.log(
      'Setup invited for one hour. Sign in again with Google. No permissions granted.',
    );
  } else {
    const { operatorSetup, ...claims } = account.customClaims ?? {};
    if (
      operatorSetup?.googleUid !== google.uid ||
      operatorSetup.email !== email ||
      !(operatorSetup.expires > Date.now()) ||
      factors.length !== 1 ||
      factors[0].factorId !== 'totp' ||
      !factors[0].uid
    )
      throw Error(
        'A current invitation and one enrolled authenticator are required',
      );
    const batch = db.batch();
    batch.create(ref, {
      name: account.displayName || 'Operator',
      email,
      phone: null,
      role: 'admin',
      permissions,
      authMode: 'google-totp',
      googleUid: google.uid,
      factorUid: factors[0].uid,
      grantedAtSeconds: Math.floor(Date.now() / 1000),
      createdAt: now(),
    });
    batch.create(db.collection('auditLogs').doc(), {
      ...audit,
      event: 'ADMIN_GRANT',
      permissions,
    });
    await batch.commit();
    await auth.revokeRefreshTokens(uid);
    await auth.setCustomUserClaims(uid, { ...claims, admin: true });
    console.log(
      'Grant recorded. Sign in again with Google and your authenticator.',
    );
  }
} else {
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
}
