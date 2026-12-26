import {api} from '../../config/firebase';
import React from 'react';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../config/marketplace';
import StatusBadge from '../../components/common/StatusBadge';

export default function ArtistEarningsPage() {
  const {showToast}=useStore();
  const [orders,setOrders]=React.useState([]);
  React.useEffect(()=>{api('/artist/earnings').then(setOrders).catch(e=>showToast(e.message,'neutral'))},[]);
  const sum=rows=>rows.reduce((n,o)=>n+o.amount,0)/100;
  const netEarnings=sum(orders);
  const commission=orders.reduce((n,o)=>n+(o.commission||0),0)/100;
  const adjustments=orders.reduce((n,o)=>n+(o.deducted||0),0)/100;
  const totalSales=netEarnings+commission+adjustments;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl font-semibold text-brown-dark">Earnings &amp; Payouts</h1>
        <p className="text-sm text-ink-muted mt-1">
          Up to 40 earnings records. Only completed transfers count as paid.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Sales', value: formatCurrency(totalSales) },
          { label: 'Commission', value: `- ${formatCurrency(commission)}` },
          { label: 'Transferred', value: formatCurrency(sum(orders.filter(o=>o.status==='COMPLETED'))) },
          { label: 'Pending', value: formatCurrency(sum(orders.filter(o=>o.status!=='COMPLETED'))) },
          {label:'Refund deductions',value:formatCurrency(adjustments)},
          { label: 'Net Earnings', value: formatCurrency(netEarnings), highlight: true },
        ].map((item) => (
          <div key={item.label} className={`p-5 rounded-2xl border ${item.highlight ? 'bg-cream border-gold' : 'bg-[#FFFDF9] border-sand/60'} shadow-card`}>
            <p className="text-xs text-ink-muted">{item.label}</p>
            <p className="font-serif text-2xl font-semibold text-brown-dark mt-1">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="mm-card p-6 space-y-4">
        <h2 className="font-serif text-2xl font-semibold text-brown-dark">Settlement History</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[540px]">
            <thead className="bg-cream/80 text-xs uppercase tracking-wider text-brown-warm">
              <tr>
                <th className="p-3.5">Payout ID</th>
                <th className="p-3.5">Date</th>
                <th className="p-3.5">Order Ref</th>
                <th className="p-3.5">Net Amount</th>
                <th className="p-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand/50">
              {orders.map((o, i) => (
                <tr key={o.id}>
                  <td className="p-3.5 font-medium text-brown-dark">{o.reference||'—'}</td>
                  <td className="p-3.5 text-ink-muted">{new Date(o.at._seconds*1000).toLocaleDateString()}</td>
                  <td className="p-3.5 text-ink-muted">#{o.order}</td>
                  <td className="p-3.5 font-semibold text-brown-dark">{formatCurrency(o.amount/100)}</td>
                  <td className="p-3.5"><StatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
