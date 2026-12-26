import { initializeApp } from 'firebase/app';
import { getMessaging, onBackgroundMessage } from 'firebase/messaging/sw';
const env = import.meta.env;
const app = initializeApp({
  appId: env.VITE_FIREBASE_APP_ID,
  apiKey: env.VITE_FIREBASE_API_KEY,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  messagingSenderId: env.VITE_FIREBASE_SENDER_ID,
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow('/notifications'));
});
onBackgroundMessage(getMessaging(app), (payload) =>
  self.registration.showNotification('Makers & Muse', {
    body: 'Open your account to see an update.',
    tag: payload.data?.notificationId,
  }),
);
