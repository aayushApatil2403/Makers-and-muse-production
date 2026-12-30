import { api, auth } from './firebase';
import workerUrl from './pushWorker.js?worker&url';
const key = 'mam_push_enabled';
export const available =
  import.meta.env.PROD &&
  import.meta.env.VITE_LOCAL_ONLY !== 'true' &&
  import.meta.env.VITE_ENABLE_PUSH === 'true' &&
  !!import.meta.env.VITE_FIREBASE_VAPID_KEY &&
  'Notification' in window;
export const optedIn = () =>
  available && localStorage.getItem(key) === auth.currentUser?.uid;
async function messaging() {
  const sdk = await import('firebase/messaging');
  if (!(await sdk.isSupported()))
    throw Error('Push is unavailable in this browser.');
  return { sdk, instance: sdk.getMessaging(auth.app) };
}
async function token() {
  const { sdk, instance } = await messaging();
  const registration = await navigator.serviceWorker.register(workerUrl, {
    scope: '/assets/',
    type: 'module',
  });
  return sdk.getToken(instance, {
    vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
    serviceWorkerRegistration: registration,
  });
}
export async function enable() {
  if (!available || (await Notification.requestPermission()) !== 'granted')
    throw Error('Allow browser notifications to receive updates.');
  const uid = auth.currentUser.uid;
  const value = await token();
  if (auth.currentUser?.uid !== uid) return;
  await api('/push', { token: value }, 'PUT');
  localStorage.setItem(key, uid);
  window.dispatchEvent(new Event('mam-push-change'));
}
export async function disable() {
  if (!optedIn()) return;
  localStorage.removeItem(key);
  window.dispatchEvent(new Event('mam-push-change'));
  const { sdk, instance } = await messaging();
  try {
    if (Notification.permission === 'granted')
      await api('/push', { token: await token() }, 'DELETE');
  } finally {
    await sdk.deleteToken(instance);
  }
}
export async function foreground(uid) {
  if (!optedIn() || Notification.permission !== 'granted') return;
  const { sdk, instance } = await messaging();
  const refreshed = await token();
  if (auth.currentUser?.uid !== uid || !optedIn()) return;
  await api('/push', { token: refreshed }, 'PUT');
  return sdk.onMessage(instance, () =>
    window.dispatchEvent(new Event('mam-notification')),
  );
}
