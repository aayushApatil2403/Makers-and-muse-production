import React, { useState } from 'react';
import {
  multiFactor,
  TotpMultiFactorGenerator,
  linkWithPopup,
  GoogleAuthProvider,
} from 'firebase/auth';
import { auth } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';

export default function AccountSecurity() {
  const { logout } = useAuth();
  const [secret, setSecret] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [linked, setLinked] = useState(
    auth.currentUser.providerData.some((p) => p.providerId === 'google.com'),
  );
  const [enrolled, setEnrolled] = useState(
    multiFactor(auth.currentUser).enrolledFactors.some(
      (f) => f.factorId === 'totp',
    ),
  );
  async function run(fn) {
    setBusy(true);
    setError('');
    try {
      await fn();
    } catch (e) {
      setError(
        e.code === 'auth/requires-recent-login'
          ? 'Sign out and sign in again to continue.'
          : e.code === 'auth/credential-already-in-use'
            ? 'This Google identity already belongs to another account.'
            : e.message,
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="space-y-3">
      <h3 className="font-serif text-xl">Sign-in security</h3>
      {linked ? (
        <p>Google account linked</p>
      ) : (
        <button
          disabled={busy}
          className="mm-btn-secondary"
          onClick={() =>
            run(async () => {
              await linkWithPopup(auth.currentUser, new GoogleAuthProvider());
              setLinked(true);
            })
          }
        >
          Link Google to this account
        </button>
      )}
      {enrolled ? (
        <p>Authenticator enrolled</p>
      ) : secret ? (
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const code = e.currentTarget.code.value;
            run(async () => {
              await multiFactor(auth.currentUser).enroll(
                TotpMultiFactorGenerator.assertionForEnrollment(secret, code),
                'Authenticator',
              );
              setSecret(null);
              setEnrolled(true);
              await logout();
            });
          }}
        >
          <p>
            Enter this private setup key into your authenticator app. Never
            share the key. After confirmation, sign in again.
          </p>
          <code className="block break-all">{secret.secretKey}</code>
          <input
            className="mm-input"
            required
            type="text"
            name="code"
            pattern="[0-9]{6}"
            inputMode="numeric"
            placeholder="Six-digit authenticator code"
          />
          <button disabled={busy} className="mm-btn-primary">
            Verify and sign out
          </button>
          <button type="button" onClick={() => setSecret(null)}>
            Cancel
          </button>
        </form>
      ) : import.meta.env.DEV || import.meta.env.VITE_LOCAL_ONLY === 'true' ? (
        <p>
          Authenticator enrollment requires the configured Firebase project.
        </p>
      ) : (
        <button
          className="mm-btn-secondary"
          disabled={busy}
          onClick={() =>
            run(async () => {
              const session = await multiFactor(auth.currentUser).getSession();
              setSecret(await TotpMultiFactorGenerator.generateSecret(session));
            })
          }
        >
          Set up authenticator
        </button>
      )}
      <p role="alert">{error}</p>
    </section>
  );
}
