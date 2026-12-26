import { createHash } from 'node:crypto';
import { Router } from 'express';
import { getMessaging } from 'firebase-admin/messaging';
import { FieldValue } from 'firebase-admin/firestore';
import { z } from 'zod';
import { db, id, local, now, check } from './firebase.js';

export const notifications = Router();
const enabled = !local && process.env.ENABLE_PUSH === 'true';
export const delivery = () => (enabled ? { pushDue: Date.now() } : {});
notifications.get('/notifications', async (req, res) => {
  const uid = res.locals.actor.uid;
  let q = db
    .collection('notifications')
    .where('uid', '==', uid)
    .orderBy('at', 'desc')
    .limit(30);
  if (req.query.before) {
    const cursor = await db
      .doc('notifications/' + id.parse(req.query.before))
      .get();
    check(cursor.data()?.uid === uid, 400);
    q = q.startAfter(cursor);
  }
  const rows = await q.get();
  res.json(
    rows.docs.map((d) => ({
      id: d.id,
      event: d.get('event'),
      status: d.data().status,
      order: d.data().order,
      at: d.get('at').toMillis(),
    })),
  );
});
const device = (body: unknown) => {
  const { token } = z
    .object({ token: z.string().min(20).max(4096) })
    .parse(body);
  return {
    token,
    ref: db.doc(
      'pushTokens/' + createHash('sha256').update(token).digest('hex'),
    ),
  };
};
notifications.put('/push', async (req, res) => {
  check(enabled, 503, 'Push delivery disabled');
  const { ref, token } = device(req.body);
  await ref.set({ token, uid: res.locals.actor.uid, at: now() });
  res.json({ ok: true });
});
notifications.delete('/push', async (req, res) => {
  const { ref } = device(req.body);
  await db.runTransaction(async (t) => {
    if ((await t.get(ref)).data()?.uid === res.locals.actor.uid) t.delete(ref);
  });
  res.json({ ok: true });
});

// Durable retries share the same transaction as the business event.
async function dispatch(ref: FirebaseFirestore.DocumentReference) {
  const row = await db.runTransaction(async (t) => {
    const r = (await t.get(ref)).data();
    if (!r?.pushDue || r.pushDue > Date.now()) return;
    t.update(ref, {
      pushDue: Date.now() + 120000,
      attempts: (r.attempts || 0) + 1,
    });
    return r;
  });
  if (!row) return;
  try {
    const account = (await db.doc('users/' + row.uid).get()).data();
    if (account && !account.suspended) {
      const targets = await db
        .collection('pushTokens')
        .where('uid', '==', row.uid)
        .limit(10)
        .get();
      const devices = targets.docs.filter(
        (d) => d.get('at').toMillis() > Date.now() - 90 * 86400000,
      );
      if (devices.length) {
        const result = await getMessaging().sendEachForMulticast({
          tokens: devices.map((d) => d.get('token')),
          data: { event: row.event, notificationId: ref.id },
        });
        let failed = false;
        for (const [i, r] of result.responses.entries())
          if (!r.success) {
            if (
              [
                'messaging/invalid-registration-token',
                'messaging/registration-token-not-registered',
              ].includes(r.error?.code || '')
            )
              await devices[i].ref.delete({
                lastUpdateTime: devices[i].updateTime,
              });
            else failed = true;
          }
        if (failed) throw Error('Retry delivery');
      }
    }
    await ref.update({ pushDue: FieldValue.delete(), processedAt: now() });
  } catch {
    const attempts = (row.attempts || 0) + 1;
    await ref.update(
      attempts >= 5
        ? { pushDue: FieldValue.delete(), pushFailed: true }
        : { pushDue: Date.now() + 30000 * 2 ** attempts },
    );
  }
}
export function startPush() {
  if (!enabled) return;
  let running = false;
  setInterval(async () => {
    if (running) return;
    running = true;
    try {
      const batch = await db
        .collection('notifications')
        .where('pushDue', '<=', Date.now())
        .limit(25)
        .get();
      for (const d of batch.docs) await dispatch(d.ref);
    } catch {
      console.error('Push dispatch unavailable');
    } finally {
      running = false;
    }
  }, 30000).unref();
}
