import {useSearchParams} from 'react-router-dom';
import PrivateImage from '../../components/common/PrivateImage';
import {api} from '../../config/firebase';
import React, { useState } from 'react';
import { Search, Check, X, Plus, Trash2, Star, Percent } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../config/marketplace';
import StatusBadge from '../../components/common/StatusBadge';
import ArtistAvatar from '../../components/common/ArtistAvatar';

export function AdminCustomersPage() {
  const { customers, setCustomers, showToast } = useStore();
  const [query, setQuery] = useState('');
  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.email.toLowerCase().includes(query.toLowerCase()) ||
      c.city.toLowerCase().includes(query.toLowerCase())
  );

  React.useEffect(()=>{api('/admin/users').then(setCustomers).catch(e=>showToast(e.message,'neutral'))},[]);
  const toggleStatus = async (id) => {
    try{await api('/admin/users/'+id,{suspended:customers.find(c=>c.id===id).status==='Active'},'PATCH')}
    catch(e){showToast(e.message,'neutral');return}
    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: c.status === 'Active' ? 'Suspended' : 'Active' } : c))
    );
    showToast('Customer account status updated.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl font-semibold text-brown-dark">Customer Management</h1>
          <p className="text-sm text-ink-muted mt-1">Search buyers, inspect spending summaries, and manage account status.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-3" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search customers..." className="mm-input pl-10 rounded-full" />
        </div>
      </div>

      <div className="mm-card overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[680px]">
          <thead className="bg-cream/80 text-xs uppercase tracking-wider text-brown-warm">
            <tr><th className="p-4">Customer</th><th className="p-4">City</th><th className="p-4">Orders</th><th className="p-4">Spent</th><th className="p-4">Status</th><th className="p-4 text-right">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-sand/50">
            {filtered.map((c) => (
              <tr key={c.id} className="hover:bg-ivory-deep/50">
                <td className="p-4"><p className="font-semibold text-brown-dark">{c.name}</p><p className="text-xs text-ink-muted">{c.email}</p></td>
                <td className="p-4 text-ink-muted">{c.city}</td>
                <td className="p-4 text-brown-dark font-medium">{c.ordersCount}</td>
                <td className="p-4 font-semibold text-brown-dark">{formatCurrency(c.totalSpent)}</td>
                <td className="p-4"><StatusBadge status={c.status} /></td>
                <td className="p-4 text-right">
                  <button onClick={() => toggleStatus(c.id)} className="mm-btn-secondary py-1.5 px-3 text-xs">
                    {c.status === 'Active' ? 'Suspend' : 'Reactivate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminArtistsPage() {
  const { showToast } = useStore();
  const [artists, setArtists] = useState([]);
  const [busy, setBusy] = useState(true);
  const [more, setMore] = useState(false);
  const [error, setError] = useState('');
  async function load(after) {
    setBusy(true);
    setError('');
    try {
      const rows = await api('/admin/artists' + (after ? '?after=' + encodeURIComponent(after) : ''));
      setArtists(previous => after ? previous.concat(rows) : rows);
      setMore(rows.length === 40);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  React.useEffect(() => { load(); }, []);
  async function review(artist, approved) {
    if (artist.verificationStatus === 'Approved' && !window.confirm('Revoke approval for ' + artist.name + '?')) return;
    setBusy(true);
    setError('');
    try {
      await api('/admin/artists/' + artist.id, {
        approved, revision: artist.revision, description: artist.description,
      }, 'PATCH');
      const verificationStatus = approved ? 'Approved' : 'Rejected';
      setArtists(rows => rows.map(row => row.id === artist.id ? { ...row, verificationStatus, decided: true } : row));
      showToast(artist.name + ' · ' + verificationStatus);
    } catch (e) {
      setError(e.message);
      showToast(e.message, 'neutral');
    } finally {
      setBusy(false);
    }
  }
  const [query, setQuery] = useState('');
  const filtered = artists.filter((a) => a.name.toLowerCase().includes(query.toLowerCase()) || a.studioName.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl font-semibold text-brown-dark">Artist Management &amp; Verification</h1>
          <p className="text-sm text-ink-muted mt-1">Verify documents independently and approve or reject creator onboarding.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-3" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search artists..." className="mm-input pl-10 rounded-full" />
        </div>
      </div>

      <button className="mm-btn-secondary" disabled={busy} onClick={() => load()}>Refresh applications</button>
      {error && <p role="alert">{error}</p>}
      {!busy && !error && !filtered.length && <p>No matching artists on the loaded pages.</p>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((a) => (
          <div key={a.id} className="mm-card p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <ArtistAvatar name={a.name} src={a.avatar} size="lg" />
                <div>
                  <h3 className="font-serif text-2xl font-semibold text-brown-dark">{a.name}</h3>
                  <p className="text-xs text-gold font-medium">{a.studioName} · {a.city}</p>
                </div>
              </div>
              <StatusBadge status={a.verificationStatus} />
            </div>
            <div className="text-xs text-ink-muted bg-cream/60 rounded-xl p-3 space-y-1">
              <strong>Artist description</strong>
              <p className="whitespace-pre-wrap break-words">{a.description || 'Awaiting description'}</p>
              {a.journey && <p className="break-words"><strong>Creative journey</strong> {a.journey}</p>}
              <strong className="block">Artwork samples</strong>
              {a.artwork?.length ? a.artwork.map((image, index) => (
                <div key={image}>Artwork {index + 1}<PrivateImage id={image} /></div>
              )) : <p>Awaiting artwork</p>}
              <strong className="block">Verification proof</strong>
              {a.file ? <PrivateImage key={a.file} id={a.file}/> : <p>Awaiting verification image</p>}
            </div>
            {a.verificationStatus === 'Pending' && (
              <div className="flex flex-wrap gap-2">
                <button disabled={busy} onClick={() => review(a, true)} className="mm-btn-primary py-1.5 px-4 text-xs">
                  <Check className="w-3.5 h-3.5" /> Approve
                </button>
                <button disabled={busy} onClick={() => review(a, false)} className="mm-btn-secondary py-1.5 px-4 text-xs">
                  <X className="w-3.5 h-3.5" /> Reject
                </button>
              </div>
            )}
            {a.verificationStatus === 'Approved' && !a.decided && (
              <button disabled={busy} onClick={() => review(a, false)} className="underline text-sm">Revoke approval</button>
            )}
          </div>
        ))}
      </div>
      {more && <button className="mm-btn-secondary" disabled={busy} onClick={() => load(artists.at(-1).id)}>Load more artists</button>}
    </div>
  );
}

export function AdminProductApprovalPage() {
  const { products, setProductApproval } = useStore();
  const [filter, setFilter] = useState('Pending');
  const [reasons, setReasons] = useState({});
  const list = filter === 'All' ? products : products.filter((p) => p.approvalStatus === filter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl font-semibold text-brown-dark">Product Approval</h1>
        <p className="text-sm text-ink-muted mt-1">Inspect submitted artworks for authenticity before publishing live.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {['Pending', 'Approved', 'Rejected', 'All'].map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium border ${filter === t ? 'bg-brown-dark text-ivory border-brown-dark' : 'bg-[#FFFDF9] text-brown-dark border-sand'}`}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {list.map((p) => (
          <div key={p.id} className="mm-card p-5 flex flex-col sm:flex-row gap-4">
            <img loading="lazy" decoding="async" src={p.image} alt={p.title} className="w-full sm:w-28 h-28 rounded-2xl object-cover shrink-0 border border-sand/60" />
            <div className="flex-1 space-y-2 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-serif text-xl font-semibold text-brown-dark truncate">{p.title}</h3>
                <StatusBadge status={p.approvalStatus} />
              </div>
              <p className="text-xs text-ink-muted">by {p.artistName} · {p.category} · {formatCurrency(p.price)}</p>
              <input
                value={reasons[p.id] || ''}
                onChange={(e) => setReasons({ ...reasons, [p.id]: e.target.value })}
                placeholder="Optional rejection reason..."
                className="mm-input py-1.5 text-xs"
              />
              <div className="flex gap-2 pt-1">
                <button onClick={() => setProductApproval(p.id, 'Approved')} className="mm-btn-primary py-1.5 px-3.5 text-xs">Approve</button>
                <button onClick={() => setProductApproval(p.id, 'Rejected', reasons[p.id] || 'Needs clearer studio photos')} className="rounded-full border border-[#D9B6A8] text-[#8B4429] px-3.5 py-1.5 text-xs font-medium hover:bg-[#F3DFD5]">Reject</button>
              </div>
            </div>
          </div>
        ))}
        {list.length === 0 && <div className="mm-card p-8 text-center text-sm text-ink-muted md:col-span-2">No products in this queue.</div>}
      </div>
    </div>
  );
}

export function AdminOrdersPage() {
  const {reloadOrders,showToast:report}=useStore();
  React.useEffect(()=>{reloadOrders().catch(e=>report(e.message,'neutral'))},[]);
  const { orders: allOrders } = useStore();
  const [params]=useSearchParams();
  const query=(params.get('q')||'').trim().toLowerCase();
  const orders=allOrders.filter(o=>[o.id,o.customerName,o.artistName,o.status,o.paymentStatus].join(' ').toLowerCase().includes(query));
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl font-semibold text-brown-dark">Order Management</h1>
        <p className="text-sm text-ink-muted mt-1">Monitor marketplace orders, payment status, and dispatch tracking.</p>
      </div>
      <div className="mm-card overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[760px]">
          <thead className="bg-cream/80 text-xs uppercase tracking-wider text-brown-warm">
            <tr><th className="p-4">Order ID</th><th className="p-4">Customer</th><th className="p-4">Artist</th><th className="p-4">Payment</th><th className="p-4">Total</th><th className="p-4">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-sand/50">
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="p-4 font-semibold text-brown-dark">#{o.id}<div className="text-xs font-normal text-ink-muted">{o.date}</div></td>
                <td className="p-4">{o.customerName}</td>
                <td className="p-4 text-ink-muted">{o.artistName}</td>
                <td className="p-4 text-xs text-ink-muted">{o.paymentStatus}</td>
                <td className="p-4 font-semibold text-brown-dark">{formatCurrency(o.total)}</td>
                <td className="p-4">
                  <StatusBadge status={o.status}/>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminCommissionsPage() {
  const { orders, commissionRate, setCommissionRate, showToast } = useStore();
  const [summary,setSummary]=useState({});
  React.useEffect(()=>{
    api('/admin/settings').then(s=>setCommissionRate((s?.commissionBps??0)/10000)).catch(e=>showToast(e.message,'neutral'));
    api('/admin/reports').then(setSummary).catch(e=>showToast(e.message,'neutral'));
  },[]);
  const platformCut=summary.commission/100,artistCut=summary.net/100,totalSales=platformCut+artistCut;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl font-semibold text-brown-dark">Commission Management</h1>
        <p className="text-sm text-ink-muted mt-1">Configure the proposed marketplace commission rate (default 10%).</p>
      </div>
      <div className="mm-card-cream p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-beige flex items-center justify-center text-brown-dark"><Percent className="w-5 h-5" /></div>
          <div>
            <p className="text-sm font-semibold text-brown-dark">Current Platform Commission Rate</p>
            <p className="text-xs text-ink-muted">Applies to new orders only.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            max={30}
            value={Math.round(commissionRate * 100)}
            onChange={(e) => setCommissionRate(Math.max(0, Math.min(30, Number(e.target.value))) / 100)}
            className="mm-input w-20 text-center font-semibold"
          />
          <span className="text-sm font-semibold text-brown-dark">%</span>
          <button onClick={async()=>{try{await api('/admin/settings',{commissionBps:Math.round(commissionRate*10000)},'PATCH');showToast('Commission updated')}catch(e){showToast(e.message,'neutral')}}} className="mm-btn-primary py-2 px-4 text-xs">Save</button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="mm-card p-5"><p className="text-xs text-ink-muted">Total Sales</p><p className="font-serif text-3xl font-semibold text-brown-dark mt-1">{formatCurrency(totalSales)}</p></div>
        <div className="mm-card p-5"><p className="text-xs text-ink-muted">Platform Commission</p><p className="font-serif text-3xl font-semibold text-gold mt-1">{formatCurrency(platformCut)}</p></div>
        <div className="mm-card p-5"><p className="text-xs text-ink-muted">Artist Earnings</p><p className="font-serif text-3xl font-semibold text-sage-deep mt-1">{formatCurrency(artistCut)}</p></div>
      </div>
    </div>
  );
}

export function AdminComplaintsPage() {
  const { complaints, setComplaints, updateComplaint, showToast } = useStore();
  const [replies, setReplies] = useState({});
  function respond(ticket,status,fallback){
    return updateComplaint(ticket.id,status,replies[ticket.id]?.trim()||fallback);
  }
  React.useEffect(()=>{api('/admin/complaints').then(setComplaints).catch(e=>showToast(e.message,'neutral'))},[]);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl font-semibold text-brown-dark">Refund &amp; Complaints</h1>
        <p className="text-sm text-ink-muted mt-1">Resolve damaged item claims, returns, and missing product reports fairly.</p>
      </div>
      <div className="space-y-4">
        {complaints.map((c) => (
          <div key={c.id} className="mm-card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="font-serif text-2xl font-semibold text-brown-dark">{c.id} · {c.type}</span>
                <StatusBadge status={c.status} />
              </div>
              <span className="text-xs text-ink-muted">Order #{c.order} · {new Date(c.at._seconds*1000).toLocaleDateString()}</span>
            </div>
            <p className="text-sm text-ink"><strong>{c.itemTitle || "Whole order"}</strong> · {c.notes}</p>
            <p className="text-xs text-ink-muted">Customer: <strong className="text-brown-dark">{c.uid}</strong></p>
            {c.attachmentId&&<PrivateImage id={c.attachmentId}/>}
            {c.resolutionNote && <p className="text-xs bg-sage/40 text-sage-deep rounded-xl p-2.5">Last reply · {c.resolutionNote}</p>}
            <label className="block text-sm">Reply to customer (optional)
              <input className="mm-input" maxLength={120} value={replies[c.id]||''} onChange={e=>setReplies({...replies,[c.id]:e.target.value})}/>
            </label>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => respond(c, 'Resolved', 'Review closed. Any refund requires separate authorization.')} className="mm-btn-primary py-1.5 px-3.5 text-xs">Close review</button>
              <button onClick={() => respond(c, 'In Review', 'We are reviewing your request.')} className="mm-btn-secondary py-1.5 px-3.5 text-xs">Mark In Review</button>
              <button onClick={() => respond(c, 'Rejected', 'Request rejected.')} className="rounded-full border border-[#D9B6A8] text-[#8B4429] px-3.5 py-1.5 text-xs font-medium hover:bg-[#F3DFD5]">Reject</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminCouponsPage() {
  const { coupons, addCoupon, toggleCoupon, showToast } = useStore();
  const [form, setForm] = useState({ code: '', type: 'Percentage', value: 15, validity: '2026-12-31', usageLimit: 100 });
  const [justToggledId, setJustToggledId] = useState(null);
  const [justActivatedId, setJustActivatedId] = useState(null);

  const {setCoupons}=useStore();
  React.useEffect(()=>{api('/admin/coupons').then(setCoupons).catch(e=>showToast(e.message,'neutral'))},[]);
  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.code.trim()) return;
    if(!await addCoupon({ ...form, code: form.code.toUpperCase(), value: Number(form.value), usageLimit: Number(form.usageLimit), active: true }))return;
    setForm({ code: '', type: 'Percentage', value: 15, validity: '2026-12-31', usageLimit: 100 });
  };

  const handleToggle = async (cp) => {
    const willBeActive = !cp.active;
    if(!await toggleCoupon(cp.id))return;
    setJustToggledId(cp.id);
    if (willBeActive) {
      setJustActivatedId(cp.id);
      showToast(`${cp.code} is now Active!`);
    } else {
      showToast(`${cp.code} paused`, 'neutral');
    }
    setTimeout(() => {
      setJustToggledId((curr) => (curr === cp.id ? null : curr));
      setJustActivatedId((curr) => (curr === cp.id ? null : curr));
    }, 900);
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-4xl font-semibold text-brown-dark">Coupon &amp; Promotion</h1>
      <form onSubmit={handleCreate} className="mm-card-cream p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
        <div><label className="mm-label">Code</label><input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="FESTIVE15" className="mm-input py-2" /></div>
        <div><label className="mm-label">Type</label><select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="mm-input py-2"><option>Percentage</option><option>Flat</option></select></div>
        <div><label className="mm-label">Value</label><input type="number" min={1} value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className="mm-input py-2" /></div>
        <div><label className="mm-label">Expiry</label><input type="date" value={form.validity} onChange={(e) => setForm({ ...form, validity: e.target.value })} className="mm-input py-2" /></div>
        <button type="submit" className="mm-btn-primary py-2.5"><Plus className="w-4 h-4" /> Create</button>
      </form>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {coupons.map((cp) => {
          const isPopping = justActivatedId === cp.id;
          const isToggling = justToggledId === cp.id;
          return (
            <div
              key={cp.id}
              className={`relative mm-card p-5 space-y-3 transition-all duration-300 ${
                cp.active ? 'border-sage-deep/40 bg-[#FFFDF9]' : 'opacity-85 bg-ivory-deep/70'
              } ${isPopping ? 'animate-coupon-pop border-sage-deep' : ''}`}
            >
              {/* Celebratory subtle feedback pill when activated */}
              {isPopping && (
                <span className="animate-sparkle-burst absolute -top-2.5 right-4 inline-flex items-center gap-1 rounded-full bg-sage-deep text-ivory text-[10px] font-semibold px-2.5 py-0.5 shadow-md">
                  <Check className="w-3 h-3" /> Activated!
                </span>
              )}

              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-lg text-brown-dark">{cp.code}</span>
                <span
                  key={`${cp.id}-${cp.active}`}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium transition-all duration-300 ${
                    cp.active ? 'bg-sage text-sage-deep' : 'bg-[#EAE3DA] text-[#6E6053]'
                  } ${isToggling ? 'animate-badge-bounce' : ''}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${cp.active ? 'bg-sage-deep animate-pulse' : 'bg-[#9A8A7B]'}`} />
                  {cp.active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <p className="text-sm text-brown-warm font-medium">{cp.type === 'Percentage' ? `${cp.value}% OFF` : `${formatCurrency(cp.value)} OFF`}</p>
              <p className="text-xs text-ink-muted">Used {cp.used}/{cp.usageLimit} · Valid till {cp.validity}</p>

              <div className="flex items-center justify-between pt-2 border-t border-sand/50">
                <button
                  type="button"
                  onClick={() => handleToggle(cp)}
                  role="switch"
                  aria-checked={cp.active}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                    cp.active ? 'bg-sage-deep border-sage-deep' : 'bg-sand border-sand'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-flex h-4 w-4 items-center justify-center rounded-full bg-ivory shadow transition-transform duration-300 ease-out ${
                      cp.active ? 'translate-x-6 scale-105' : 'translate-x-0.5'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => handleToggle(cp)}
                  className={`text-xs font-medium rounded-full px-3.5 py-1.5 border transition-all duration-200 active:scale-95 ${
                    cp.active
                      ? 'bg-cream border-sand text-brown-dark hover:bg-beige'
                      : 'bg-brown-dark border-brown-dark text-ivory hover:bg-brown-warm shadow-sm'
                  }`}
                >
                  {cp.active ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AdminMiscPage({ section }) {
  const { products, categories, setCategories, showToast } = useStore();
  const [newCat, setNewCat] = useState('');

  async function category(name,archive){
    try{
     await api('/admin/categories',{name,archive},'PATCH');
     setCategories(await api('/categories'));setNewCat('');
    }catch(e){showToast(e.message,'neutral')}
  }
  if (section === 'categories') {
    return (
      <div className="space-y-6 max-w-3xl">
        <h1 className="font-serif text-4xl font-semibold text-brown-dark">Categories</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newCat.trim()) return;
            category(newCat.trim(),false);
          }}
          className="flex gap-2"
        >
          <input value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="New category name..." className="mm-input rounded-full" />
          <button type="submit" className="mm-btn-primary px-5 shrink-0">Add</button>
        </form>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {categories.map((cat) => (
            <div key={cat} className="mm-card p-4 flex items-center justify-between">
              <span className="font-medium text-brown-dark">{cat}</span>
              <button onClick={() => category(cat,true)} className="text-[#8B4429] p-1.5 hover:bg-[#F3DFD5] rounded-full">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'reviews') {
    const allReviews = products.flatMap((p) => (p.reviews || []).map((r) => ({ ...r, productTitle: p.title })));
    return (
      <div className="space-y-5">
        <h1 className="font-serif text-4xl font-semibold text-brown-dark">Reviews &amp; Ratings</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {allReviews.map((r) => (
            <div key={r.id} className="mm-card p-5 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-sm text-brown-dark">{r.author} · <span className="text-gold">{r.productTitle}</span></span>
                <span className="inline-flex items-center gap-0.5 text-xs"><Star className="w-3.5 h-3.5 fill-gold text-gold" />{r.rating}</span>
              </div>
              <p className="text-sm text-ink-muted">{r.comment}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'reports') return <Reports/>;

  return (
    <div className="max-w-3xl space-y-5">
      <h1 className="font-serif text-4xl font-semibold text-brown-dark">
        {section === 'settings' ? 'Marketplace Settings' : 'Admin Help & Support'}
      </h1>
      <div className="mm-card p-6 space-y-4 text-sm text-ink-muted">
        {section === 'settings' ? <CheckoutSettings/> : <a href="/policies/grievance-and-customer-support" className="underline">Grievance and customer support policy</a>}
      </div>
    </div>
  );
}

function CheckoutSettings(){
 const [values,setValues]=useState(null);
 const [status,setStatus]=useState('Loading…');
 const [saving,setSaving]=useState(false);
 const fields={merchant:'Merchant name',upi:'SBI UPI ID',qr:'QR image URL (HTTPS)',taxBps:'Tax (basis points)',commissionBps:'Commission (basis points)',standard:'Standard shipping (paise)',express:'Express shipping (paise)',freeAt:'Free shipping threshold (paise)'};
 React.useEffect(()=>{api('/admin/settings').then(data=>{setValues(data||{});setStatus('')}).catch(e=>setStatus(e.message))},[]);
 async function save(e){
  e.preventDefault();
  setSaving(true);
  try{await api('/admin/settings',values,'PUT');setStatus('Checkout settings saved.')}catch(e){setStatus(e.message)}finally{setSaving(false)}
 }
 if(!values)return <p>{status}</p>;
 return <form onSubmit={save} className="grid gap-4">
 <p>100 basis points equal 1%. Check the merchant, UPI ID and QR image before saving.</p>
 {Object.entries(fields).map(([key,label])=>{
 const numeric=!['merchant','upi','qr'].includes(key);
 return <label key={key}>{label}<input className="mm-input" required type={numeric?'number':key==='qr'?'url':'text'} min={numeric?0:undefined} value={values[key]??''} onChange={e=>setValues({...values,[key]:numeric&&e.target.value!==''?Number(e.target.value):e.target.value})}/></label>
 })}
 <button disabled={saving} className="mm-btn-primary">Save checkout settings</button>
 <p role="status">{status}</p>
 </form>
}

function Reports(){
 const [data,setData]=useState(null);
 const [error,setError]=useState('');
 React.useEffect(()=>{api('/admin/reports').then(setData).catch(e=>setError(e.message))},[]);
 if(!data)return <p>{error||'Loading reports…'}</p>;
 const rows=[['Products',data.products],['Artists',data.artists],['Orders',data.orders],['Verified receipts in paise',data.gross],['Commission in paise',data.commission],['Artist earnings in paise',data.net]];
 return <main className="space-y-6"><h1 className="font-serif text-4xl">Reports &amp; Analytics</h1>
 <div className="grid grid-cols-2 gap-5">{rows.map(([title,value])=><div className="mm-card p-6" key={title}>{title}<p className="font-serif text-3xl">{value}</p></div>)}</div>
 <a className="mm-btn-primary" download="mam-summary.csv" href={'data:text/csv;charset=utf-8,'+encodeURIComponent(rows.map(row=>row.join(',')).join('\n'))}>Export CSV</a></main>;
}
