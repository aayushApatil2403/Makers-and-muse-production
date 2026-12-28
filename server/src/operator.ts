import type { DecodedIdToken, UserRecord } from 'firebase-admin/auth';
import type { DocumentData } from 'firebase-admin/firestore';

// Only a trusted operator can create this profile. A setup claim carries no access.
export function googleOperator(
  token: DecodedIdToken,
  account: UserRecord,
  profile: DocumentData | undefined,
) {
  if (profile?.role !== 'admin' || profile.authMode !== 'google-totp')
    return false;
  const google = account.providerData.find(
    (p) => p.providerId === 'google.com',
  );
  const factors = account.multiFactor?.enrolledFactors ?? [];
  return Boolean(
    !profile.suspended &&
    !account.disabled &&
    token.uid === account.uid &&
    account.emailVerified &&
    token.email_verified &&
    account.email &&
    token.email === account.email &&
    account.email === profile.email &&
    google?.uid &&
    google.uid === profile.googleUid &&
    google.email === account.email &&
    token.firebase.sign_in_provider === 'google.com' &&
    token.admin === true &&
    account.customClaims?.admin === true &&
    token.firebase.sign_in_second_factor === 'totp' &&
    factors.length === 1 &&
    factors[0].factorId === 'totp' &&
    factors[0].uid === profile.factorUid &&
    (!token.firebase.second_factor_identifier ||
      token.firebase.second_factor_identifier === profile.factorUid) &&
    Number.isSafeInteger(profile.grantedAtSeconds) &&
    token.auth_time > profile.grantedAtSeconds,
  );
}
