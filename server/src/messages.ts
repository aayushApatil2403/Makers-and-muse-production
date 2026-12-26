import { delivery } from './notifications.js';
import { Router, type Response } from 'express';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { db, id, now, check } from './firebase.js';
export const messages = Router();
type Actor = { uid: string; role: string; permissions: string[] };
const moderator = (a: Actor) =>
  a.role === 'admin' && a.permissions.includes('chat');
const key = (a: Actor) => (moderator(a) ? 'support' : a.uid);
function inbox(a: Actor) {
  const all = db.collection('conversations');
  return (moderator(a) ? all : all.where('members', 'array-contains', a.uid))
    .orderBy('at', 'desc')
    .limit(30);
}
function view(d: FirebaseFirestore.QueryDocumentSnapshot, a: Actor) {
  const row = d.data();
  const peer = row.members.find((uid: string) => uid !== a.uid);
  return {
    id: d.id,
    participantName: row.names?.[peer] || peer || 'Makers & Muse support',
    otherParty: row.support
      ? 'Support'
      : moderator(a)
        ? row.names?.[row.members[1]] || row.members[1]
        : 'Artist and customer',
    userType: row.support
      ? 'Support'
      : a.role === 'customer'
        ? 'Artist'
        : 'Customer',
    lastMessage: row.lastMessage || '',
    lastId: row.lastId,
    at: row.at?.toMillis(),
    unreadCount: row.unread?.[key(a)] || 0,
    read: row.read?.[peer || 'support'] || null,
  };
}
messages.post('/conversations', async (req, res) => {
  const a = res.locals.actor;
  const artist = id.optional().parse(req.body?.artistId);
  check(a.role === 'customer' || (!artist && a.role === 'artist'));
  const members = [a.uid];
  const names: Record<string, string> = { [a.uid]: res.locals.record.name };
  if (artist) {
    const [approval, profile] = await db.getAll(
      db.doc('artistVerifications/' + artist),
      db.doc('users/' + artist),
    );
    check(
      approval.data()?.approved === true &&
        profile.data()?.role === 'artist' &&
        !profile.get('suspended'),
    );
    members.push(artist);
    names[artist] = profile.get('name') || 'Artist';
  }
  const ref = db
    .collection('conversations')
    .doc(createHash('sha256').update(JSON.stringify(members)).digest('hex'));
  await db.runTransaction(async (t) => {
    if (!(await t.get(ref)).exists)
      t.create(ref, { members, names, support: !artist, at: now() });
  });
  res.status(201).json({ id: ref.id });
});
messages.get('/conversations', async (req, res) => {
  const a = res.locals.actor;
  let q = inbox(a);
  if (req.query.before) {
    const cursor = await db
      .doc('conversations/' + id.parse(req.query.before))
      .get();
    check(
      cursor.exists && (moderator(a) || cursor.get('members').includes(a.uid)),
    );
    q = q.startAfter(cursor);
  }
  res.json((await q.get()).docs.map((d) => view(d, a)));
});
// Stream only summaries. The active thread fetches its latest page on a new message.
messages.get('/conversations/live', (req, res: Response) => {
  const a = res.locals.actor;
  res.set({
    'Content-Type': 'text/event-stream',
    'X-Accel-Buffering': 'no',
    'Cache-Control': 'no-store, no-transform',
  });
  res.flushHeaders();
  const stop = () => res.end();
  const userWatch = db.doc('users/' + a.uid).onSnapshot((d) => {
    const u = d.data();
    if (
      !u ||
      u.suspended ||
      u.phone !== a.phone ||
      u.role !== a.role ||
      (moderator(a) && !u.permissions?.includes('chat'))
    )
      stop();
  }, stop);
  const unsubscribe = inbox(a).onSnapshot((rows) => {
    if (
      !res.write(
        'data: ' + JSON.stringify(rows.docs.map((d) => view(d, a))) + '\n\n',
      )
    )
      stop();
  }, stop);
  const heartbeat = setInterval(() => res.write(': ping\n\n'), 20000);
  const expires = setTimeout(
    stop,
    Math.min(300000, Math.max(1, res.locals.expires - Date.now())),
  );
  res.once('close', () => {
    unsubscribe();
    userWatch();
    clearTimeout(expires);
    clearInterval(heartbeat);
  });
});
messages.use('/conversations/:id/messages', async (req, res, next) => {
  const ref = db.doc('conversations/' + id.parse(req.params.id));
  const row = (await ref.get()).data();
  const a = res.locals.actor;
  check(row && (row.members.includes(a.uid) || moderator(a)));
  res.locals.thread = ref;
  next();
});
messages.get('/conversations/:id/messages', async (req, res) => {
  const ref: FirebaseFirestore.DocumentReference = res.locals.thread;
  let q = ref.collection('messages').orderBy('at', 'desc').limit(30);
  if (req.query.before) {
    const cursor = await ref
      .collection('messages')
      .doc(id.parse(req.query.before))
      .get();
    check(cursor.exists, 400);
    q = q.startAfter(cursor);
  }
  const rows = await q.get();
  res.json(
    rows.docs.map((d) => ({
      ...d.data(),
      id: d.id,
      at: d.get('at').toMillis(),
    })),
  );
});
messages.post('/conversations/:id/messages/read', async (req, res) => {
  const ref: FirebaseFirestore.DocumentReference = res.locals.thread;
  const a = res.locals.actor;
  const last = id.parse(req.body?.lastId);
  await db.runTransaction(async (t) => {
    const row = (await t.get(ref)).data();
    check(row && (row.members.includes(a.uid) || moderator(a)));
    if (row.lastId !== last || !row.unread?.[key(a)]) return;
    t.update(ref, {
      unread: { ...row.unread, [key(a)]: 0 },
      read: { ...row.read, [key(a)]: last },
    });
  });
  res.json({ ok: true });
});
messages.post('/conversations/:id/messages', async (req, res) => {
  const ref: FirebaseFirestore.DocumentReference = res.locals.thread;
  const a = res.locals.actor;
  const text = z.string().trim().min(1).max(2000).parse(req.body?.text);
  const msg = ref.collection('messages').doc();
  await db.runTransaction(async (t) => {
    const row = (await t.get(ref)).data();
    check(row && (row.members.includes(a.uid) || moderator(a)));
    const unread = { ...row.unread, [key(a)]: 0 };
    const support =
      row.support && !moderator(a)
        ? (
            await t.get(
              db.collection('users').where('role', '==', 'admin').limit(50),
            )
          ).docs
            .filter(
              (doc) =>
                !doc.get('suspended') &&
                doc.get('permissions')?.includes('chat'),
            )
            .map((doc) => doc.id)
        : [];
    for (const uid of [...row.members, ...support])
      if (uid !== a.uid) {
        if (row.members.includes(uid)) unread[uid] = (unread[uid] || 0) + 1;
        t.create(db.collection('notifications').doc(), {
          ...delivery(),
          uid,
          event: 'MESSAGE',
          conversation: ref.id,
          at: now(),
        });
      }
    if (!moderator(a)) unread.support = (unread.support || 0) + 1;
    t.create(msg, {
      sender: a.uid,
      senderName: moderator(a)
        ? 'Makers & Muse support'
        : res.locals.record.name,
      text,
      at: now(),
    });
    t.update(ref, {
      unread,
      lastMessage: text.slice(0, 120),
      lastId: msg.id,
      at: now(),
    });
  });
  res.json({ id: msg.id, ok: true });
});
