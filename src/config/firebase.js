import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
const local = import.meta.env.DEV || import.meta.env.VITE_LOCAL_ONLY === 'true';
export const config = local
  ? {
      projectId: 'demo-mam',
      apiKey: 'demo-only',
      authDomain: 'demo-mam.firebaseapp.com',
    }
  : {
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      ...(import.meta.env.VITE_FIREBASE_APP_ID
        ? {
            appId: import.meta.env.VITE_FIREBASE_APP_ID,
            messagingSenderId: import.meta.env.VITE_FIREBASE_SENDER_ID,
          }
        : {}),
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    };
export const auth =
  Object.values(config).every(Boolean) &&
  (local || import.meta.env.VITE_API_URL?.startsWith('https://'))
    ? getAuth(initializeApp(config))
    : null;
if (local) connectAuthEmulator(auth, 'http://127.0.0.1:9099');
// Share simultaneous reads only within the same Firebase session. Never cache writes.
const pendingReads = new Map();
export function api(path, data, method = data ? 'POST' : 'GET') {
  const account = auth.currentUser;
  if (method !== 'GET') return request(account, path, data, method);
  const previous = pendingReads.get(path);
  if (previous && previous.account === account) return previous.promise;
  const promise = request(account, path, data, method).finally(() => {
    if (pendingReads.get(path)?.promise === promise) pendingReads.delete(path);
  });
  pendingReads.set(path, { account, promise });
  return promise;
}

async function request(account, path, data, method) {
  const headers = data === undefined ? {} : { 'Content-Type': 'application/json' };
  // These routes are served before authentication and return only public data.
  const publicRead = method === 'GET' && ['/categories', '/products', '/artists'].includes(path);
  if (account && !publicRead) headers.Authorization = 'Bearer ' + (await account.getIdToken());
  const response = await fetch(
    (local ? '' : import.meta.env.VITE_API_URL) + '/api/v1/' + path.replace(/^\/+/, ''),
    { method, headers, cache: publicRead && account ? 'no-store' : 'default', body: JSON.stringify(data) },
  );
  const body = await response.json().catch(() => null);
  if (!response.ok)
    throw Object.assign(Error(body?.error || 'Service unavailable'), {
      status: response.status,
    });
  return body;
}

// Streaming fetch keeps the bearer token out of URLs, logs and browser history.
export function subscribeInbox(receive, fail) {
  const control = new AbortController();
  const account = auth.currentUser;
  let retry;
  async function connect() {
    try {
      const response = await fetch(
        (local ? '' : import.meta.env.VITE_API_URL) + '/api/v1/conversations/live',
        {
          signal: control.signal,
          headers: { Authorization: 'Bearer ' + (await account.getIdToken()) },
        },
      );
      if (!response.ok) {
        if ([401, 403].includes(response.status)) {
          receive([]);
          fail('Sign in again to access messages.');
          return;
        }
        throw Error();
      }
      const reader = response.body
        .pipeThrough(new TextDecoderStream())
        .getReader();
      let buffer = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const parts = (buffer + value).split('\n\n');
        buffer = parts.pop();
        for (const part of parts)
          if (part.startsWith('data: ')) receive(JSON.parse(part.slice(6)));
      }
    } catch {
      if (!control.signal.aborted) fail('Reconnecting to messages…');
    }
    if (!control.signal.aborted && auth.currentUser === account)
      retry = setTimeout(connect, 3000);
  }
  connect();
  return () => {
    control.abort();
    clearTimeout(retry);
  };
}
