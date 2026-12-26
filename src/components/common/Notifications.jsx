import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../config/firebase';
import { available, optedIn, enable, disable } from '../../config/push';
export default function Notifications() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [more, setMore] = useState(false);
  const [enabled, setEnabled] = useState(optedIn);
  async function load(before) {
    try {
      const page = await api(
        '/notifications' + (before ? '?before=' + before : ''),
      );
      setRows((old) => (before ? [...old, ...page] : page));
      setMore(page.length === 30);
    } catch (e) {
      setError(e.message);
    }
  }
  useEffect(() => {
    const refresh = () => load();
    refresh();
    window.addEventListener('mam-notification', refresh);
    return () => window.removeEventListener('mam-notification', refresh);
  }, []);
  return (
    <section className="mm-card p-6 space-y-4 max-w-3xl mx-auto">
      <h2 className="font-serif text-3xl">Notifications</h2>
      {available && (
        <button
          className="mm-btn-secondary"
          onClick={async () => {
            try {
              await (enabled ? disable() : enable());
              setError('');
            } catch (e) {
              setError(e.message);
            } finally {
              setEnabled(optedIn());
            }
          }}
        >
          {enabled
            ? 'Turn off browser notifications'
            : 'Enable browser notifications'}
        </button>
      )}
      {error && <p role="alert">{error}</p>}
      {!rows.length && !error && <p>No updates yet.</p>}
      {rows.map((row) => {
        const prefix =
          user.role === 'artist'
            ? '/artist'
            : user.role === 'admin'
              ? '/admin'
              : '';
        const to =
          row.event === 'MESSAGE'
            ? prefix + (prefix === '/admin' ? '/chat' : '/messages')
            : row.order
              ? prefix + '/orders'
              : prefix || '/account';
        return (
          <Link
            className="block p-3 rounded-2xl bg-cream/60"
            key={row.id}
            to={to}
          >
            <strong className="capitalize">
              {row.event.replaceAll('_', ' ').toLowerCase()}
            </strong>{' '}
            {row.status} {row.order && '#' + row.order}
            <p className="text-xs">{new Date(row.at).toLocaleString()}</p>
          </Link>
        );
      })}
      {more && (
        <button onClick={() => load(rows.at(-1).id)}>Older updates</button>
      )}
    </section>
  );
}
