import React, { useState, useEffect } from 'react';
import { api } from '../../config/firebase';
import { formatCurrency } from '../../config/marketplace';
export default function FinancePage() {
  const [records, setRecords] = useState({ refunds: [], earnings: [] });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState(null);
  async function inspect(order) {
    setError('');
    try {
      setSummary(await api('/admin/finance/' + encodeURIComponent(order)));
    } catch (e) {
      setError(e.message);
    }
  }
  async function allocate(e, row) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const deductions = summary.earnings
      .map((r) => ({ earning: r.id, amount: Number(data.get(r.id)) }))
      .filter((d) => d.amount > 0);
    setBusy(true);
    try {
      await api('/admin/finance/' + row.id + '/reconcile', {
        marketplace: Number(data.get('marketplace')),
        deductions,
        note: data.get('note'),
      });
      await inspect(row.order);
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  function load() {
    api('/admin/finance')
      .then(setRecords)
      .catch((e) => setError(e.message));
  }
  useEffect(() => {
    load();
  }, []);
  async function submit(event, row, operation) {
    event.preventDefault();
    const action = event.nativeEvent.submitter.value;
    const body = { action, amount: row.amount };
    if (action === 'CONFIRM') {
      const data = new FormData(event.currentTarget);
      if (!data.has('confirmed') || Number(data.get('amount')) !== row.amount)
        return setError('Verify the exact transfer amount first.');
      body.reference = data.get('reference');
    }
    setBusy(true);
    setError('');
    try {
      await api('/admin/' + operation + '/' + row.id, body);
      await inspect(row.order);
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="space-y-6">
      <h1 className="font-serif text-3xl">Refunds and artist settlements</h1>
      <p>
        Approval records a decision. Confirm only after independently verifying
        a completed manual transfer.
      </p>
      <p role="alert">{error}</p>
      <form
        className="flex gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          inspect(e.currentTarget.order.value.trim());
        }}
      >
        <input
          name="order"
          className="mm-input"
          placeholder="Order ID"
          required
        />
        <button className="mm-btn-secondary">Reconcile</button>
      </form>
      {summary && (
        <section className="mm-card p-5 space-y-3">
          <h2 className="font-serif text-xl">Order {summary.order}</h2>
          {Object.entries({
            Credit: summary.credit,
            Refunded: summary.refunded,
            Commission: summary.commission,
            'Paid to artists': summary.paid,
            'Outstanding earnings': summary.due,
            'Cash after transfers': summary.cashAfterTransfers,
          }).map(([name, value]) => (
            <p key={name}>
              {name} · {formatCurrency(value / 100)}
            </p>
          ))}
          <p>
            {summary.discrepancies.join(' · ') || 'No recorded discrepancies'}
          </p>
          {summary.refunds
            .filter((r) => r.status === 'COMPLETED' && !r.reconciledAt)
            .map((r) => (
              <form
                key={r.id}
                className="space-y-2"
                onSubmit={(e) => allocate(e, r)}
              >
                <p>
                  Allocate {r.amount} paise from refund {r.id}. Enter only
                  agreed deductions.
                </p>
                <label>
                  Marketplace share in paise
                  <input
                    name="marketplace"
                    required
                    type="number"
                    min="0"
                    className="mm-input"
                  />
                </label>
                {summary.earnings
                  .filter((x) => x.status === 'PENDING')
                  .map((x) => (
                    <label key={x.id}>
                      Artist {x.artistId} in paise
                      <input
                        name={x.id}
                        type="number"
                        min="0"
                        max={x.amount}
                        defaultValue="0"
                        className="mm-input"
                      />
                    </label>
                  ))}
                <input
                  className="mm-input"
                  name="note"
                  required
                  maxLength={120}
                  placeholder="Approval reference or reason"
                />
                <button disabled={busy} className="mm-btn-secondary">
                  Record allocation
                </button>
              </form>
            ))}
        </section>
      )}
      {Object.entries(records).map(([key, rows]) => (
        <section key={key} className="space-y-4">
          <h2 className="font-serif text-2xl">
            {key === 'refunds' ? 'Refund requests' : 'Artist earnings'}
          </h2>
          {rows.map((row) => (
            <form
              key={row.id}
              className="mm-card p-5 space-y-3"
              onSubmit={(event) =>
                submit(
                  event,
                  row,
                  key === 'refunds' ? 'refunds' : 'settlements',
                )
              }
            >
              <p>
                Order {row.order} · {row.uid || row.artistId} ·{' '}
                {formatCurrency(row.amount / 100)} · {row.status}
              </p>
              <p>{row.reason || row.reference}</p>
              <button
                type="button"
                className="underline"
                onClick={() => inspect(row.order)}
              >
                Check this order
              </button>
              {['PENDING', 'REQUESTED'].includes(row.status) && (
                <>
                  <button
                    className="mm-btn-secondary"
                    value="APPROVE"
                    disabled={busy}
                  >
                    Approve
                  </button>
                  {key === 'refunds' && (
                    <button
                      className="mm-btn-secondary"
                      value="REJECT"
                      disabled={busy}
                    >
                      Reject
                    </button>
                  )}
                </>
              )}
              {row.status === 'APPROVED' && (
                <>
                  <input
                    required
                    className="mm-input"
                    name="reference"
                    placeholder="Transfer reference"
                  />
                  <input
                    required
                    className="mm-input"
                    name="amount"
                    type="number"
                    placeholder="Amount transferred in paise"
                  />
                  <label>
                    <input type="checkbox" name="confirmed" required /> I
                    confirmed the completed bank transfer
                  </label>
                  <button
                    className="mm-btn-primary"
                    value="CONFIRM"
                    disabled={busy}
                  >
                    Record completed transfer
                  </button>
                </>
              )}
            </form>
          ))}
        </section>
      ))}
    </main>
  );
}
