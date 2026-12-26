import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { z } from 'zod';

export const local = process.env.NODE_ENV !== 'production';
const env = process.env;
if (local) {
  env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099';
  env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080';
} else if (env.FIREBASE_AUTH_EMULATOR_HOST || env.FIRESTORE_EMULATOR_HOST) {
  throw Error('Emulators forbidden in production');
}
export const origin = local
  ? 'http://localhost:5173'
  : z
      .string()
      .regex(/^https:\/\/[\w.-]+$/)
      .parse(env.WEB_ORIGIN);
initializeApp({
  projectId: local
    ? 'demo-mam'
    : z.string().min(6).parse(env.FIREBASE_PROJECT_ID),
});
export const auth = getAuth();
export const db = getFirestore();
export const now = () => FieldValue.serverTimestamp();
export function check(
  value: unknown,
  status = 403,
  message = 'Access denied',
): asserts value {
  if (!value) throw Object.assign(Error(message), { status });
}
export const id = z.string().regex(/^[\w-]{1,100}$/);
export const label = z.string().trim().min(1).max(120);
