import { delivery } from './notifications.js';
import { Router } from 'express';
import { z } from 'zod';
import { db, id, now, check, label } from './firebase.js';

export const finance = Router();
finance.post('/refunds', async (req, res) => {
  const { order, amount, reason } = z
    .object({ order: id, amount: z.int().positive(), reason: label })
    .parse(req.body);
  const uid = res.locals.actor.uid;
  const ref = db.collection('refunds').doc();
  await db.runTransaction(async (t) => {
    const parent = db.doc('orders/' + order);
    const o = (await t.get(parent)).data();
    check(o && o.uid === uid && o.payment === 'VERIFIED');
    check(
      amount + (o.refundHeld ?? 0) <= o.total,
      409,
      'Requires reconciliation',
    );
    t.update(parent, { refundHeld: (o.refundHeld ?? 0) + amount });
    t.create(ref, {
      uid,
      order,
      amount,
      reason,
      status: 'REQUESTED',
      at: now(),
    });
    t.create(db.collection('auditLogs').doc(), {
      uid,
      event: 'REFUND_REQUEST',
      refund: ref.id,
      at: now(),
    });
  });
  res.status(201).json({ id: ref.id });
});
finance.get('/refunds', async (_, res) => {
  const rows = await db
    .collection('refunds')
    .where('uid', '==', res.locals.actor.uid)
    .limit(30)
    .get();
  res.json(rows.docs.map((d) => ({ ...d.data(), id: d.id })));
});
finance.get('/artist/earnings', async (_, res) => {
  const actor = res.locals.actor;
  check(actor.role === 'artist');
  const rows = await db
    .collection('artistEarnings')
    .where('artistId', '==', actor.uid)
    .limit(40)
    .get();
  res.json(rows.docs.map((d) => ({ ...d.data(), id: d.id })));
});
// Mounted behind the /admin permission guard.
finance.post('/admin/:operation/:id', async (req, res, next) => {
  if (!['refunds', 'settlements'].includes(req.params.operation)) return next();
  const actor = res.locals.actor;
  const refund = req.params.operation === 'refunds';
  check(
    actor.role === 'admin' && actor.permissions.includes(req.params.operation),
  );
  const { action, reference, amount } = z
    .object({
      action: z.enum(['APPROVE', 'REJECT', 'CONFIRM']),
      reference: z
        .string()
        .trim()
        .toUpperCase()
        .regex(/^[A-Z0-9]{6,40}$/)
        .optional(),
      amount: z.int().positive(),
    })
    .parse(req.body);
  const ref = db.doc(
    (refund ? 'refunds/' : 'artistEarnings/') + id.parse(req.params.id),
  );
  await db.runTransaction(async (t) => {
    const row = (await t.get(ref)).data();
    check(row && row.amount === amount, 409, 'Amount mismatch');
    if (
      action === 'CONFIRM' &&
      row.status === 'COMPLETED' &&
      row.reference === reference
    )
      return;
    const parent = db.doc('orders/' + row.order);
    const o = (await t.get(parent)).data();
    check(o?.payment === 'VERIFIED');
    if (!refund) {
      const seller = (await t.get(db.doc('sellerOrders/' + ref.id))).data();
      check(
        seller?.status === 'Delivered' &&
          (o.refundHeld ?? 0) === (o.reconciledRefunds ?? 0),
        409,
        'Reconcile delivery and refunds first',
      );
    }
    if (action === 'CONFIRM') {
      check(
        row.status === 'APPROVED' && reference,
        409,
        'Approval and transfer reference required',
      );
      const claim = db.doc('transferReferences/' + reference);
      check(!(await t.get(claim)).exists, 409, 'Duplicate reference');
      t.create(claim, { target: ref.path, at: now() });
      t.update(ref, { status: 'COMPLETED', reference, completedAt: now() });
      if (refund) t.update(parent, { refunded: (o.refunded ?? 0) + amount });
      if (!refund)
        t.create(db.doc('artistSettlements/' + ref.id), {
          amount,
          order: row.order,
          artistId: row.artistId,
          reference,
          at: now(),
        });
    } else {
      check(
        row.status === (refund ? 'REQUESTED' : 'PENDING'),
        409,
        'Already reviewed',
      );
      if (action === 'REJECT') {
        check(refund);
        t.update(parent, { refundHeld: o.refundHeld - amount });
        t.update(ref, { status: 'REJECTED' });
      } else {
        if (!refund) t.update(parent, { settlementStarted: true });
        t.update(ref, { status: 'APPROVED' });
      }
    }
    t.create(db.collection('notifications').doc(), {
      ...delivery(),
      uid: row.uid ?? row.artistId,
      event: req.params.operation + '_' + action,
      at: now(),
    });
    t.create(db.collection('auditLogs').doc(), {
      uid: actor.uid,
      action,
      reference: reference ?? null,
      target: ref.path,
      amount,
      at: now(),
    });
  });
  res.json({ ok: true });
});

// A refund does not silently change a seller's agreed payout. Record each
// deduction explicitly and leave completed bank transfers immutable.
finance.post('/admin/finance/:id/reconcile', async (req, res) => {
  const a = res.locals.actor;
  check(
    a.role === 'admin' &&
      ['refunds', 'settlements', 'finance'].every((p) =>
        a.permissions.includes(p),
      ),
  );
  const refund = db.doc('refunds/' + id.parse(req.params.id));
  const { note, deductions, marketplace } = z
    .object({
      note: label,
      marketplace: z.int().nonnegative(),
      deductions: z
        .array(z.object({ earning: id, amount: z.int().positive() }))
        .max(30),
    })
    .parse(req.body);
  check(
    new Set(deductions.map((d) => d.earning)).size === deductions.length,
    400,
  );
  await db.runTransaction(async (t) => {
    const r = (await t.get(refund)).data();
    check(
      r && r.status === 'COMPLETED' && !r.reconciledAt,
      409,
      'Already allocated or awaiting transfer',
    );
    check(
      marketplace + deductions.reduce((n, d) => n + d.amount, 0) === r.amount,
      409,
      'Allocations must match the refund',
    );
    const parent = db.doc('orders/' + r.order);
    const order = (await t.get(parent)).data();
    check(order?.payment === 'VERIFIED');
    const rows = deductions.length
      ? await t.getAll(
          ...deductions.map((d) => db.doc('artistEarnings/' + d.earning)),
        )
      : [];
    rows.forEach((doc, n) => {
      const row = doc.data();
      const amount = deductions[n].amount;
      check(
        row &&
          row.order === r.order &&
          row.status === 'PENDING' &&
          amount <= row.amount,
        409,
        'Only pending earnings on this order can be adjusted',
      );
      t.update(doc.ref, {
        amount: row.amount - amount,
        deducted: (row.deducted ?? 0) + amount,
        status: row.amount === amount ? 'OFFSET' : 'PENDING',
      });
      t.create(db.collection('notifications').doc(), {
        ...delivery(),
        uid: row.artistId,
        event: 'EARNINGS_ADJUSTED',
        order: r.order,
        at: now(),
      });
    });
    t.update(parent, {
      reconciledRefunds: (order.reconciledRefunds ?? 0) + r.amount,
    });
    t.update(refund, { reconciledAt: now(), marketplace, deductions });
    t.create(db.collection('auditLogs').doc(), {
      uid: a.uid,
      action: 'RECONCILE',
      refund: refund.id,
      order: r.order,
      marketplace,
      deductions,
      note,
      at: now(),
    });
  });
  res.json({ ok: true });
});
finance.get('/admin/finance/:id', async (req, res) => {
  const order = id.parse(req.params.id);
  const [parent, refunds, earnings] = await Promise.all([
    db.doc('orders/' + order).get(),
    db.collection('refunds').where('order', '==', order).get(),
    db.collection('artistEarnings').where('order', '==', order).get(),
  ]);
  const o = parent.data();
  check(o, 404, 'Unknown order');
  const settlements = earnings.empty
    ? []
    : (
        await db.getAll(
          ...earnings.docs.map((d) => db.doc('artistSettlements/' + d.id)),
        )
      ).filter((d) => d.exists);
  const paid = settlements.reduce((n, d) => n + d.get('amount'), 0);
  const refunded = refunds.docs.reduce(
    (n, d) => n + (d.get('status') === 'COMPLETED' ? d.get('amount') : 0),
    0,
  );
  const due = earnings.docs.reduce((n, d) => n + d.get('amount'), 0);
  const commission = earnings.docs.reduce((n, d) => n + d.get('commission'), 0);
  const credit = o.payment === 'VERIFIED' ? (o.verifiedCredit ?? o.total) : 0;
  const discrepancies: string[] = [];
  if (o.payment !== 'VERIFIED') discrepancies.push('Bank credit not verified');
  else {
    const claim = await db.doc('utrClaims/' + o.utr).get();
    if (
      claim.data()?.order !== order ||
      !claim.data()?.verified ||
      credit !== o.total
    )
      discrepancies.push('Credit or UTR discrepancy');
    if (o.subtotal + o.tax + o.shipping - o.discount !== credit)
      discrepancies.push('Order total discrepancy');
    if (
      o.items.reduce(
        (n: number, i: { commission: number }) => n + i.commission,
        0,
      ) !== commission
    )
      discrepancies.push('Commission discrepancy');
    if ((o.refundHeld ?? 0) !== (o.reconciledRefunds ?? 0))
      discrepancies.push('Open refund allocation');
    if (
      earnings.docs.some((d) =>
        d.get('status') === 'COMPLETED'
          ? !settlements.some(
              (s) =>
                s.id === d.id &&
                s.get('amount') === d.get('amount') &&
                s.get('reference') === d.get('reference'),
            )
          : settlements.some((s) => s.id === d.id),
      )
    )
      discrepancies.push('Transfer discrepancy');
  }
  res.json({
    order,
    credit,
    refunded,
    paid,
    due: due - paid,
    commission,
    cashAfterTransfers: credit - paid - refunded,
    discrepancies,
    earnings: earnings.docs.map((d) => ({ ...d.data(), id: d.id })),
    refunds: refunds.docs.map((d) => ({ ...d.data(), id: d.id })),
  });
});
