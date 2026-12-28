import SecuritySettings from '../components/common/SecuritySettings';
import {foreground,disable} from '../config/push';
import Agreement from '../components/common/Agreement';
import { ARTIST_VERSION, RETURN_VERSION } from '../policies/policiesData';
const agreementFields = (role, accepted) =>
  role === 'artist' && accepted
    ? { artistAgreement: ARTIST_VERSION, returnAgreement: RETURN_VERSION }
    : {};
import React, { useEffect, useRef, useState } from 'react';
import {
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  EmailAuthProvider,
  getMultiFactorResolver,
  TotpMultiFactorGenerator,
  onAuthStateChanged,
  signOut,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  RecaptchaVerifier,
  linkWithPhoneNumber,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
} from 'firebase/auth';
import { auth, api } from '../config/firebase';

export default function ServerAuth({ context: Context, children }) {
  const [user, setUser] = useState(null);
  const [stage, setStage] = useState('loading');
  const [error, setError] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [until, setUntil] = useState(0);
  const [roleChoice, setRoleChoice] = useState('customer');
  const [busy, setBusy] = useState(false);
  const resolver = useRef();
  const verifier = useRef(),
    confirmation = useRef(),
    registration = useRef();
  const [pushVersion,setPushVersion]=useState(0);
  useEffect(()=>{
    const refresh=()=>setPushVersion(v=>v+1);
    window.addEventListener('mam-push-change',refresh);
    return ()=>window.removeEventListener('mam-push-change',refresh);
  },[]);
  useEffect(()=>{
    if(!user)return;
    let stop,closed=false;
    foreground(user.id).then(fn=>{if(closed)fn?.();else stop=fn}).catch(()=>console.warn('Browser notifications unavailable'));
    return ()=>{closed=true;stop?.()};
  },[user?.id,pushVersion]);
  async function refresh(account) {
    setError('');
    if (!account) {
      confirmation.current = null;
      registration.current = null;
      setUser(null);
      setStage('ready');
      return;
    }
    try {
      await account.reload();
      if (!account.emailVerified) return setStage('email');
      const token = await account.getIdTokenResult(true);
      if (auth.currentUser?.uid !== account.uid) return;
      if (!account.phoneNumber) {
        if (token.signInProvider !== 'google.com') return setStage('phone');
        if (token.claims.admin !== true) {
          const invite = token.claims.operatorSetup;
          if (invite?.expires > Date.now() && invite.email === account.email) {
            setUser(null);
            return setStage('operator');
          }
          return setStage('phone');
        }
        if (token.signInSecondFactor !== 'totp')
          throw Error('Sign out and sign in again with Google and your authenticator.');
      }
      if (token.signInProvider === 'phone') return setStage('primary');
      const profile = await api('/session', registration.current || {});
      if (auth.currentUser?.uid !== account.uid) return;
      setUser(profile);
      setStage('ready');
    } catch (e) {
      if (e.status === 409) setStage('register');
      else {
        setError(e.message);
        setStage('retry');
      }
    }
  }
  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, refresh);
    return () => {
      unsubscribe();
      verifier.current?.clear();
    };
  }, []);
  async function run(fn) {
    setBusy(true);
    setError('');
    try {
      await fn();
      return { ok: true };
    } catch (e) {
      if (e.code === 'auth/multi-factor-auth-required') {
        resolver.current = getMultiFactorResolver(auth, e);
        setOtp('');
        setStage('mfa');
        return { ok: false, error: '' };
      }
      setError(e.message);
      return { ok: false, error: e.message };
    } finally {
      setBusy(false);
    }
  }
  async function send() {
    if (Date.now() < until)
      throw Error('Wait a minute before requesting another code.');
    if (!/^\d{10}$/.test(phone)) throw Error('Enter a 10-digit mobile number.');
    verifier.current?.clear();
    verifier.current = new RecaptchaVerifier(auth, 'captcha', {
      size: 'invisible',
    });
    confirmation.current = await linkWithPhoneNumber(
      auth.currentUser,
      '+91' + phone,
      verifier.current,
    );
    setUntil(Date.now() + 60000);
    setStage('code');
  }
  if (!auth)
    return (
      <main className="p-8">
        Firebase and API configuration required. See docs/FIREBASE_SETUP.md.
      </main>
    );
  if (stage === 'loading') return <main className="p-8">Loading account…</main>;
  if (stage !== 'ready')
    return (
      <main className="mm-card max-w-md mx-auto my-16 space-y-4 p-8">
        <h1 className="font-serif text-3xl">
          {stage === 'operator' ? 'Set up admin sign-in' : 'Complete your account'}
        </h1>
        {stage === 'operator' && auth.currentUser && (
          <>
            <p>Use Google Authenticator with {auth.currentUser.email}. After verification, contact the person who invited you to finish granting access.</p>
            <SecuritySettings key={auth.currentUser.uid} logout={() => signOut(auth)} />
          </>
        )}
        {stage === 'primary' && (
          <>
            <p>Phone verified. Confirm your original login to finish.</p>
            {auth.currentUser.providerData.some(
              (p) => p.providerId === 'google.com',
            ) && (
              <button
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    await reauthenticateWithPopup(
                      auth.currentUser,
                      new GoogleAuthProvider(),
                    );
                    await refresh(auth.currentUser);
                  })
                }
              >
                Confirm with Google
              </button>
            )}
            {auth.currentUser.providerData.some(
              (p) => p.providerId === 'password',
            ) && (
              <>
                <input
                  className="mm-input"
                  type="password"
                  placeholder="Account password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  disabled={busy}
                  onClick={() =>
                    run(async () => {
                      await reauthenticateWithCredential(
                        auth.currentUser,
                        EmailAuthProvider.credential(
                          auth.currentUser.email,
                          password,
                        ),
                      );
                      setPassword('');
                      await refresh(auth.currentUser);
                    })
                  }
                >
                  Confirm password
                </button>
              </>
            )}
          </>
        )}
        {stage === 'mfa' && (
          <>
            <input
              className="mm-input"
              placeholder="Authenticator code"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
            <button
              disabled={busy}
              onClick={() =>
                run(async () => {
                  const hint = resolver.current.hints.find(
                    (h) => h.factorId === 'totp',
                  );
                  if (!hint)
                    throw Error('An enrolled authenticator is required.');
                  await resolver.current.resolveSignIn(
                    TotpMultiFactorGenerator.assertionForSignIn(hint.uid, otp),
                  );
                })
              }
            >
              Verify authenticator
            </button>
          </>
        )}
        {stage === 'email' && (
          <>
            <p>Verify your email using the link in your inbox, then refresh.</p>
            <button
              disabled={busy}
              onClick={() => run(() => sendEmailVerification(auth.currentUser))}
            >
              Send verification link
            </button>
          </>
        )}
        {['email', 'retry'].includes(stage) && (
          <button
            className="mm-btn-primary"
            disabled={busy}
            onClick={() => run(() => refresh(auth.currentUser))}
          >
            Refresh
          </button>
        )}
        {['phone', 'code'].includes(stage) && (
          <>
            <label>
              India (+91)
              <input
                className="mm-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </label>
            <div id="captcha" />
            <button
              className="mm-btn-primary"
              disabled={busy}
              onClick={() => run(send)}
            >
              Send verification code
            </button>
            {stage === 'code' && (
              <>
                <input
                  className="mm-input"
                  placeholder="Verification code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />
                <button
                  disabled={busy}
                  onClick={() =>
                    run(async () => {
                      const result = await confirmation.current.confirm(otp);
                      await refresh(result.user);
                    })
                  }
                >
                  Verify phone
                </button>
              </>
            )}
          </>
        )}
        {stage === 'register' && (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              registration.current = {
                name: e.target.fullName.value,
                role: roleChoice,
                ...agreementFields(
                  roleChoice,
                  e.target.elements.artistAgreement?.checked,
                ),
                acceptedTerms: true,
              };
              run(() => refresh(auth.currentUser));
            }}
          >
            <input
              required
              name="fullName"
              className="mm-input"
              placeholder="Full name"
            />
            <select
              name="role"
              value={roleChoice}
              onChange={(e) => setRoleChoice(e.target.value)}
              className="mm-input"
            >
              <option value="customer">Customer</option>
              <option value="artist">Artist</option>
            </select>
            <Agreement />
            {roleChoice === 'artist' && <Agreement artist />}
            <button className="mm-btn-primary" disabled={busy}>
              Continue
            </button>
          </form>
        )}
        <p role="alert">{error}</p>
        <button
          onClick={() => {
            signOut(auth);
            setStage('ready');
          }}
        >
          Sign out
        </button>
      </main>
    );
  return (
    <Context.Provider
      value={{
        user,
        isAuthenticated: !!user,
        signup: (form) =>
          run(async () => {
            registration.current = {
              name: form.fullName,
              role: form.role,
              ...agreementFields(form.role, form.artistAgreement),
              acceptedTerms: form.acceptedTerms,
              marketingConsent: form.marketingConsent,
            };
            setPhone(form.phone);
            const result = await createUserWithEmailAndPassword(
              auth,
              form.email,
              form.password,
            );
            await sendEmailVerification(result.user);
          }),
        loginWithCredentials: (email, password, role, remember) =>
          run(async () => {
            registration.current = null;
            await setPersistence(
              auth,
              remember ? browserLocalPersistence : browserSessionPersistence,
            );
            await signInWithEmailAndPassword(auth, email, password);
          }),
        google: () =>
          run(() => {
            registration.current = null;
            return signInWithPopup(auth, new GoogleAuthProvider()).catch(e=>{
              if(e.code==='auth/account-exists-with-different-credential')throw Error('Sign in using your original method, then link Google in Account Settings.');
              throw e;
            });
          }),
        reset: (email) => run(() => sendPasswordResetEmail(auth, email)),
        logout: async () => (await run(async()=>{await disable().catch(()=>{});await signOut(auth)})).ok,
        updateProfile: (data) =>
          run(async () => {
            const patch = await api('/profile', data, 'PATCH');
            setUser({ ...user, ...patch });
          }),
      }}
    >
      {children}
    </Context.Provider>
  );
}
