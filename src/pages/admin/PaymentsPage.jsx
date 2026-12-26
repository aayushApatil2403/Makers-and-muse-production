import React, { useState, useEffect } from 'react';
import { api } from '../../config/firebase';
import { formatCurrency } from '../../config/marketplace';

export default function PaymentsPage() {
  const [history, setHistory] = useState({});
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  function refresh() {
    api('/admin/payments')
      .then(setRows)
      .catch((e) => setError(e.message));
  }
  useEffect(() => {
    refresh();
  }, []);
  async function review(event, row) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const action = event.nativeEvent.submitter.value;
    const body = { action, submission: row.submission };
    if (action === 'VERIFIED' || action === 'MISMATCH') {
      body.utr = form.get('utr').trim();
      body.credit = Number(form.get('credit'));
      body.checkedBank = form.has('checkedBank');
      if (
        !body.checkedBank ||
        !form.get('credit') ||
        (action === 'VERIFIED'
          ? body.credit !== row.total
          : body.credit === row.total) ||
        body.utr !== row.utr
      )
        return setError(
          'Check the bank reference, credit and selected decision.',
        );
    }
    setBusy(true);
    setError('');
    try {
      await api('/admin/payments/' + row.id, body);
      refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="space-y-5">
      <h1 className="font-serif text-3xl">SBI payment verification</h1>
      <p>
        Check the official bank statement independently. A submitted reference
        or screenshot does not prove credit.
      </p>
      <p role="alert">{error}</p>
      {rows.map((row) => (
        <form
          key={row.submission}
          onSubmit={(e) => review(e, row)}
          className="mm-card p-6 space-y-3"
        >
          <h2>
            Order {row.id} · {row.payment}
          </h2>
          <p>
            Customer {row.uid} · Expected {formatCurrency(row.total / 100)} ·
            UTR {row.utr}{' '}
            {row.observedCredit != null &&
              ' · Observed ' + formatCurrency(row.observedCredit / 100)}
          </p>
          <button
            type="button"
            onClick={async () => {
              try {
                const items = await api(
                  '/admin/payments/' + row.id + '/history',
                );
                setHistory((h) => ({ ...h, [row.id]: items }));
              } catch (e) {
                setError(e.message);
              }
            }}
          >
            View submission history
          </button>
          {history[row.id]?.map((item) => (
            <p key={item.id}>
              {new Date(item.at._seconds * 1000).toLocaleString()} · {item.utr}
            </p>
          ))}
          <input
            name="utr"
            placeholder="Reference from bank"
            className="mm-input"
          />
          <input
            name="credit"
            placeholder="Bank credit in paise"
            type="number"
            className="mm-input"
          />
          <label>
            <input name="checkedBank" type="checkbox" /> I independently
            confirmed this credit in SBI records
          </label>
          <div className="flex flex-wrap gap-2">
            {['VERIFIED', 'CORRECTION', 'REJECTED', 'MISMATCH', 'FLAGGED'].map(
              (action) => (
                <button
                  disabled={busy}
                  key={action}
                  value={action}
                  className="mm-btn-secondary"
                >
                  {action}
                </button>
              ),
            )}
          </div>
        </form>
      ))}
    </main>
  );
}
