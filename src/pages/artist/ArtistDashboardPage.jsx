import { api } from '../../config/firebase';
import React from 'react';
import { Link } from 'react-router-dom';
import { Package, ShoppingBag, Clock, Wallet, PlusCircle, ArrowRight, Sparkles } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../config/marketplace';
import StatusBadge from '../../components/common/StatusBadge';

export default function ArtistDashboardPage() {
  const { products, orders, customRequests, reloadOrders,showToast } = useStore();
  React.useEffect(()=>{reloadOrders().catch(e=>showToast(e.message,'neutral'))},[]);
  const [status, setStatus] = React.useState('');
  React.useEffect(() => {
    api('/artist/profile').then(p => setStatus(p.status)).catch(e => showToast(e.message, 'neutral'));
  }, []);
  const totalSales = orders.reduce((s, o) => s + o.subtotal, 0);
  const netEarnings = totalSales-orders.flatMap(o=>o.items).reduce((n,i)=>n+i.commission,0)/100;
  const pendingOrders = orders.filter((o) => o.status === 'Processing').length;

  const stats = [
    { label: 'Total Products', value: products.length, icon: Package, tint: 'bg-cream' },
    { label: 'Total Orders', value: orders.length, icon: ShoppingBag, tint: 'bg-sage/70' },
    { label: 'Pending Orders', value: pendingOrders, icon: Clock, tint: 'bg-[#F5E6CC]' },
    { label: 'Net Earnings', value: formatCurrency(netEarnings), icon: Wallet, tint: 'bg-beige' },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl font-semibold text-brown-dark">Welcome back, Artist!</h1>
          <p className="text-sm text-ink-muted mt-1">Manage your handmade listings, orders, custom requests, and payouts.</p>
        </div>
        {status === 'Approved' && <Link to="/artist/products/new" className="mm-btn-primary shrink-0">
          <PlusCircle className="w-4 h-4" /> Add New Product
        </Link>}
      </div>
      {status && status !== 'Approved' && (
        <div className="mm-card p-5 space-y-3">
          <p>{status === 'Pending' ? 'Your application is awaiting admin review.'
            : status === 'Rejected' ? 'Your application was rejected. Update your description, artwork and proof to reapply.'
            : 'Your account is registered. Submit an artist description, artwork and proof for approval before listing products.'}</p>
          <Link className="mm-btn-primary" to="/artist/verification">
            {status === 'Pending' ? 'View application' : 'Complete artist verification'}
          </Link>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="mm-card p-5 flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl ${s.tint} flex items-center justify-center text-brown-dark shrink-0`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-ink-muted">{s.label}</p>
                <p className="font-serif text-3xl font-semibold text-brown-dark leading-tight">{s.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-7 mm-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-brown-dark">Recent Orders</h2>
            <Link to="/artist/orders" className="text-xs font-medium text-brown-warm hover:underline inline-flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-sand/50">
            {orders.slice(0, 4).map((o) => (
              <div key={o.id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img src={o.items[0]?.image} alt="" className="w-11 h-11 rounded-xl object-cover border border-sand/60" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-brown-dark truncate">#{o.id} · {o.customerName}</p>
                    <p className="text-xs text-ink-muted">{o.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <StatusBadge status={o.status} />
                  <span className="text-sm font-semibold text-brown-dark">{formatCurrency(o.subtotal)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Custom Requests & Quick Actions */}
        <div className="lg:col-span-5 space-y-5">
          <div className="mm-card-cream p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-brown-dark inline-flex items-center gap-1.5">
                <Sparkles className="w-5 h-5 text-gold" /> Custom Requests
              </h2>
              <Link to="/artist/custom-requests" className="text-xs text-brown-warm hover:underline">Manage</Link>
            </div>
            {customRequests.slice(0, 2).map((req) => (
              <div key={req.id} className="rounded-2xl bg-[#FFFDF9] border border-sand/60 p-3.5 space-y-1">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-brown-dark">{req.customerName} · {req.productTitle}</p>
                  <StatusBadge status={req.status} />
                </div>
                <p className="text-xs text-ink-muted line-clamp-2">{req.details}</p>
              </div>
            ))}
          </div>

          <div className="mm-card p-6 space-y-2.5">
            <h3 className="font-serif text-xl font-semibold text-brown-dark">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <Link to="/artist/products/new" className="mm-btn-secondary py-2 text-xs">Add Product</Link>
              <Link to="/artist/earnings" className="mm-btn-secondary py-2 text-xs">View Earnings</Link>
              <Link to="/artist/verification" className="mm-btn-secondary py-2 text-xs">Verification</Link>
              <Link to="/artist/messages" className="mm-btn-secondary py-2 text-xs">Customer Chat</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
