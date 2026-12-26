import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../config/marketplace';
import StatusBadge from '../../components/common/StatusBadge';

export default function ArtistOrdersPage() {
  const { reloadOrders,showToast,orders, updateOrderStatus } = useStore();
  React.useEffect(()=>{reloadOrders().catch(e=>showToast(e.message,"neutral"))},[]);
  const [filter, setFilter] = useState('All');
  const filtered = filter === 'All' ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl font-semibold text-brown-dark">Order Management</h1>
        <p className="text-sm text-ink-muted mt-1">Track orders and update preparation or dispatch status.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {['All', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium border ${
              filter === t ? 'bg-brown-dark text-ivory border-brown-dark' : 'bg-[#FFFDF9] text-brown-dark border-sand'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mm-card overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[700px]">
          <thead className="bg-cream/80 text-xs uppercase tracking-wider text-brown-warm">
            <tr>
              <th className="p-4">Order</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Items</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand/50">
            {filtered.map((o) => (
              <tr key={o.id}>
                <td className="p-4 font-semibold text-brown-dark">#{o.id}<div className="text-xs font-normal text-ink-muted">{o.date}</div></td>
                <td className="p-4 text-ink">{o.customerName}</td>
                <td className="p-4 text-xs text-ink-muted">{o.items.map((i) => `${i.title} ×${i.qty}`).join(', ')}</td>
                <td className="p-4 font-semibold text-brown-dark">{formatCurrency(o.subtotal)}</td>
                <td className="p-4"><StatusBadge status={o.status} /></td>
                <td className="p-4 text-right">
                  <select
                    value={o.status}
                    onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                    className="rounded-full border border-sand bg-[#FFFDF9] px-3 py-1 text-xs text-brown-dark"
                  >
                    <option>Processing</option>
                    <option>Shipped</option>
                    <option>Delivered</option>
                    <option disabled>CONFIRMED</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
