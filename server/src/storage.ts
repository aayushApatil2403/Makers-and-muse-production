import { Router, raw } from 'express';
import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import sharp from 'sharp';
import { z } from 'zod';
import { db, id, now, check, local } from './firebase.js';

export const storage = Router();
const Bucket = process.env.PRIVATE_BUCKET;
const s3 = new S3Client({ requestChecksumCalculation: 'WHEN_REQUIRED' });
// No cloud calls during development. Local images only live for this process.
const memory = new Map<string, Buffer>();
const maxBytes = 5000000;
export async function ownedFile(file: string, owner: string, purpose: string) {
  const row = (await db.doc('uploads/' + id.parse(file)).get()).data();
  check(
    row?.owner === owner && row?.purpose === purpose && row?.status === 'READY',
    403,
    'Image unavailable',
  );
}
export async function imageUrl(file: string) {
  if (local) {
    const bytes = memory.get('clean/' + file);
    return bytes ? 'data:image/webp;base64,' + bytes.toString('base64') : '';
  }
  return getSignedUrl(
    s3,
    new GetObjectCommand({ Bucket, Key: 'clean/' + file }),
    { expiresIn: 300 },
  );
}
export async function showProduct(row: FirebaseFirestore.DocumentData) {
  return row.imageId ? { ...row, image: await imageUrl(row.imageId) } : row;
}
storage.use((_, res, next) => {
  check(
    local || (process.env.AWS_REGION && Bucket),
    503,
    'Storage unavailable',
  );
  next();
});
storage.post('/', async (req, res) => {
  const { purpose, size, type } = z
    .object({
      purpose: z.enum([
        'product',
        'portfolio',
        'verification',
        'complaint',
        'reference',
      ]),
      size: z.int().min(1).max(maxBytes),
      type: z.enum(['image/jpeg', 'image/png', 'image/webp']),
    })
    .parse(req.body);
  const actor = res.locals.actor;
  if (['verification', 'product', 'portfolio'].includes(purpose))
    check(actor.role === 'artist');
  const ref = db.collection('uploads').doc();
  const url = local
    ? null
    : await getSignedUrl(
        s3,
        new PutObjectCommand({
          Bucket,
          Key: 'incoming/' + ref.id,
          ContentLength: size,
          ContentType: type,
          IfNoneMatch: '*',
        }),
        {
          expiresIn: 120,
          signableHeaders: new Set([
            'content-length',
            'content-type',
            'if-none-match',
          ]),
        },
      );
  await ref.create({
    owner: actor.uid,
    purpose,
    size,
    type,
    status: 'PENDING',
    at: now(),
  });
  res.json({ id: ref.id, url });
});
if (local)
  storage.put(
    '/:id/local',
    raw({ type: ['image/jpeg', 'image/webp', 'image/png'], limit: maxBytes }),
    async (req, res) => {
      const key = id.parse(req.params.id);
      const row = (await db.doc('uploads/' + key).get()).data();
      check(
        row && row.owner === res.locals.actor.uid && row.status === 'PENDING',
      );
      check(
        Buffer.isBuffer(req.body) &&
          req.body.length === row.size &&
          req.get('content-type') === row.type,
        400,
      );
      check(
        memory.size < 150,
        409,
        'Restart local API to clear temporary uploads',
      );
      memory.set('incoming/' + key, req.body);
      res.json({ ok: true });
    },
  );
export async function optimize(bytes: Uint8Array, type: string) {
  const image = sharp(bytes, { limitInputPixels: 20000000, failOn: 'warning' });
  const meta = await image.metadata().catch(() => null);
  check(
    meta &&
      'image/' + meta.format === type &&
      ['jpeg', 'png', 'webp'].includes(meta.format),
    400,
    'Invalid image',
  );
  return image
    .rotate()
    .resize({
      width: 1600,
      height: 1600,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .webp({ quality: 82 })
    .toBuffer();
}
storage.post('/:id/finish', async (req, res) => {
  const ref = db.doc('uploads/' + id.parse(req.params.id));
  const row = (await ref.get()).data();
  check(row && row.owner === res.locals.actor.uid && row.status === 'PENDING');
  const Key = 'incoming/' + ref.id;
  let bytes: Uint8Array | undefined = memory.get(Key);
  if (!local) {
    const file = await s3.send(new GetObjectCommand({ Bucket, Key }));
    check(file.ContentLength === row.size && file.Body, 400);
    bytes = await file.Body.transformToByteArray();
  }
  check(bytes && bytes.length === row.size, 400);
  const Body = await optimize(bytes, row.type).catch(() => {
    throw Object.assign(Error('Invalid image'), { status: 400 });
  });
  const clean = 'clean/' + ref.id;
  if (local) memory.set(clean, Body);
  else
    await s3.send(
      new PutObjectCommand({
        Bucket,
        Key: clean,
        Body,
        ContentType: 'image/webp',
      }),
    );
  await ref.update({ status: 'READY', readyAt: now() });
  if (local) memory.delete(Key);
  else
    await s3
      .send(new DeleteObjectCommand({ Bucket, Key }))
      .catch(() => console.warn('Staging cleanup pending'));
  res.json({ ok: true });
});
storage.get('/:id', async (req, res) => {
  const ref = db.doc('uploads/' + id.parse(req.params.id));
  const row = (await ref.get()).data();
  const a = res.locals.actor;
  check(
    row?.status === 'READY' &&
      (row.owner === a.uid ||
        (a.role === 'admin' && a.permissions.includes('files:' + row.purpose))),
  );
  if (a.role === 'admin')
    await db
      .collection('auditLogs')
      .add({ uid: a.uid, event: 'FILE_READ', file: ref.id, at: now() });
  res.json({ url: await imageUrl(ref.id) });
});
