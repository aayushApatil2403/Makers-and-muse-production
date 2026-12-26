import {api} from '../../config/firebase';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Palette,
  Users,
  ShoppingCart,
  IndianRupee,
  ChevronRight,
  Crown,
  Eye,
  TrendingUp,
  Star,
  Heart,
  ImagePlus,
  UserCheck,
  ShoppingBag,
  BarChart3,
  Zap,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../config/marketplace';
import StatusBadge from '../../components/common/StatusBadge';
import ArtistAvatar from '../../components/common/ArtistAvatar';
import { BotanicalCornerRight } from '../../components/common/BotanicalDecor';

function buildSmoothPath(points, tension = 0.28) {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;

    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = p1.y + (p2.y - p0.y) * tension;
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = p2.y - (p3.y - p1.y) * tension;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function MiniSparkline({ id, color = '#B58A52', points = [] }) {
  const w = 110;
  const h = 32;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = Math.max(1, max - min);
  const coords = points.map((v, i) => ({
    x: (i / Math.max(1, points.length - 1)) * w,
    y: h - 4 - ((v - min) / span) * (h - 10),
  }));
  const smooth = buildSmoothPath(coords, 0.25);
  const area = `${smooth} L ${w} ${h} L 0 ${h} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-24 h-8 overflow-visible shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#spark-${id})`} />
      <path d={smooth} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={coords[coords.length - 1].x} cy={coords[coords.length - 1].y} r="3" fill={color} stroke="#FFFDF9" strokeWidth="1.5" />
    </svg>
  );
}

export default function AdminDashboardPage() {
  const { orders, artists,reloadOrders } = useStore();
  const [range, setRange] = useState('Last 30 days');
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const [metrics,setMetrics]=useState(null);
  const [error,setError]=useState('');
  React.useEffect(()=>{
    api('/admin/reports').then(setMetrics).catch(e=>setError(e.message));
    reloadOrders().catch(()=>{});
  },[]);
  if(!metrics)return <p>{error||'Loading reports…'}</p>;
  const count=range==='Last 7 days'?7:30;
  const chartData=Array.from({length:count},(_,i)=>{
    const day=new Date(Date.now()+19800000-(count-i-1)*86400000).toISOString().slice(0,10);
    return {label:day.slice(5),val:(metrics.days[day]||0)/100};
  });
  const maxVal=Math.max(4,...chartData.map(d=>d.val));
  const chartW = 540;
  const chartH = 195;
  const coords = chartData.map((d, i) => ({
    x: (i / (chartData.length - 1)) * chartW,
    y: chartH - (d.val / maxVal) * chartH,
    ...d,
  }));
  const peakIdx = coords.reduce((best, p, i) => (p.val > coords[best].val ? i : best), 0);
  const activeIdx = hoveredIdx !== null ? hoveredIdx : peakIdx;
  const activePoint = coords[activeIdx]||coords[0];
  const linePath = buildSmoothPath(coords, 0.24);
  const areaPath = `${linePath} L ${chartW} ${chartH} L 0 ${chartH} Z`;
  const tooltipX = Math.max(0, Math.min(chartW - 84, activePoint.x - 42));

  return (
    <div className="space-y-6">
      {/* Welcome Banner — clean text on left, flush edge-to-edge art image on right, zero overlap */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#FCF5EC] via-[#F7ECDE] to-[#EFE1CF] border border-sand/70 shadow-soft">
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          <div className="md:col-span-7 p-6 sm:p-8 lg:px-10 flex flex-col justify-center space-y-1.5 relative z-10">
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-brown-dark leading-tight">
              Welcome back, Admin!
            </h1>
            <p className="text-sm text-ink-muted">
              Here&apos;s what&apos;s happening with Makers &amp; Muse today.
            </p>
          </div>
          <div className="md:col-span-5 relative h-40 md:h-auto md:min-h-[168px] overflow-hidden">
            <img
              src="/assets/products/hero-art.jpg"
              alt="Makers & Muse handmade studio"
              className="w-full h-full object-cover object-center md:rounded-l-[110px] block"
            />
          </div>
        </div>
      </div>

      {/* 4 KPI Stat Cards (Warm palette — zero purple!) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { id: 'art', label: 'Total Artworks', value: metrics.products, delta: '', icon: Palette, bg: 'bg-beige', iconClr: 'text-brown-warm', line: '#B58A52', pts: [] },
          { id: 'artists', label: 'Total Artists', value: metrics.artists, delta: '', icon: Users, bg: 'bg-[#F3E1CE]', iconClr: 'text-[#8B532B]', line: '#A06A3E', pts: [] },
          { id: 'orders', label: 'Total Orders', value: metrics.orders, delta: '', icon: ShoppingCart, bg: 'bg-sage', iconClr: 'text-sage-deep', line: '#5A6A4A', pts: [] },
          { id: 'rev', label: 'Verified receipts', value: formatCurrency(metrics.gross/100), delta: '', icon: IndianRupee, bg: 'bg-[#EFE3D2]', iconClr: 'text-brown-dark', line: '#633B24', pts: [] },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="mm-card p-5 flex items-center justify-between gap-2.5 hover:shadow-elevated hover:-translate-y-0.5 transition-all">
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2.5">
                  <div className={`w-10 h-10 rounded-full ${card.bg} flex items-center justify-center ${card.iconClr} shrink-0`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-medium text-ink-muted truncate">{card.label}</p>
                </div>
                <div className="flex items-baseline gap-2 pl-1">
                  <span className="font-serif text-3xl font-semibold text-brown-dark">{card.value}</span>
                  <span className="text-[11px] font-semibold text-sage-deep">{card.delta}</span>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* Middle 3-Column Section matching Admin reference */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Upgraded Smooth Sales Overview Area Chart */}
        <div className="xl:col-span-5 mm-card p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-brown-dark inline-flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-gold" /> Sales Overview
              </h2>
              <p className="text-[11px] text-ink-muted mt-0.5">Hover any point to inspect daily volume</p>
            </div>
            <select
              value={range}
              onChange={(e) => {
                setRange(e.target.value);
                setHoveredIdx(null);
              }}
              className="rounded-full border border-sand bg-ivory-deep px-3 py-1.5 text-xs font-medium text-brown-dark focus:outline-none focus:border-gold"
            >
              <option>Last 30 days</option>
              <option>Last 7 days</option>
            </select>
          </div>

          <div className="relative flex-1 min-h-[240px] pt-2">
            <svg viewBox={`-38 -36 ${chartW + 58} ${chartH + 66}`} className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="mmRichAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#B58A52" stopOpacity="0.42" />
                  <stop offset="55%" stopColor="#E4CBB0" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#FFF8F0" stopOpacity="0.02" />
                </linearGradient>
                <linearGradient id="mmStrokeGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#8B5A34" />
                  <stop offset="50%" stopColor="#422719" />
                  <stop offset="100%" stopColor="#B58A52" />
                </linearGradient>
                <filter id="mmLineShadow" x="-10%" y="-20%" width="120%" height="160%">
                  <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor="#633B24" floodOpacity="0.22" />
                </filter>
              </defs>

              {/* Soft grid lines */}
              {[0,maxVal/4,maxVal/2,maxVal*0.75,maxVal].map((tick) => {
                const y = chartH - (tick / maxVal) * chartH;
                return (
                  <g key={tick}>
                    <line x1="0" y1={y} x2={chartW} y2={y} stroke="#EFE2D1" strokeWidth="1" strokeDasharray={tick === 0 ? '0' : '4 5'} />
                    <text x="-10" y={y + 4} textAnchor="end" className="text-[11px] font-medium fill-[#8C7763]">
                      {tick === 0 ? '0' : Math.round(tick)}
                    </text>
                  </g>
                );
              })}

              {/* Gradient fill + smooth Bezier line */}
              <path d={areaPath} fill="url(#mmRichAreaGrad)" />
              <path
                key={range}
                d={linePath}
                fill="none"
                stroke="url(#mmStrokeGrad)"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#mmLineShadow)"
                className="animate-chart-line"
              />

              {/* Active vertical guide */}
              <line
                x1={activePoint.x}
                y1={activePoint.y}
                x2={activePoint.x}
                y2={chartH}
                stroke="#B58A52"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                opacity="0.8"
              />

              {/* Data nodes with generous hover targets */}
              {coords.map((p, idx) => {
                const isAct = idx === activeIdx;
                return (
                  <g
                    key={p.label}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  >
                    <circle cx={p.x} cy={p.y} r="18" fill="transparent" />
                    {isAct && (
                      <circle cx={p.x} cy={p.y} r="11" fill="#B58A52" opacity="0.24" />
                    )}
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isAct ? 6 : 3.5}
                      fill={isAct ? '#422719' : '#FFFDF9'}
                      stroke={isAct ? '#FFF8F0' : '#8B5A34'}
                      strokeWidth={isAct ? 2.5 : 2}
                    />
                  </g>
                );
              })}

              {/* Elevated Floating Tooltip Pill */}
              <g transform={`translate(${tooltipX}, ${activePoint.y - 42})`}>
                <rect width="84" height="30" rx="15" fill="#422719" />
                <text x="42" y="14" textAnchor="middle" className="text-[11px] font-semibold fill-[#FFF8F0]">
                  ₹{activePoint.val.toLocaleString('en-IN')}
                </text>
                <text x="42" y="25" textAnchor="middle" className="text-[9px] fill-[#E4CBB0]">
                  {activePoint.label}
                </text>
              </g>

              {/* X labels */}
              {coords.filter((_, i) => i % 2 === 0 || i === coords.length - 1).map((p) => (
                <text
                  key={p.label}
                  x={p.x}
                  y={chartH + 22}
                  textAnchor="middle"
                  className={`text-[11px] font-medium ${p.label === activePoint.label ? 'fill-[#422719] font-semibold' : 'fill-[#8C7763]'}`}
                >
                  {p.label}
                </text>
              ))}
            </svg>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="xl:col-span-4 mm-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-brown-dark inline-flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-brown-warm" /> Recent Orders
            </h2>
            <Link to="/admin/orders" className="text-xs font-medium text-brown-warm hover:underline">View All →</Link>
          </div>
          <div className="space-y-3">
            {orders.slice(0, 4).map((o) => (
              <div key={o.id} className="flex items-center justify-between gap-2.5 p-2 rounded-2xl hover:bg-ivory-deep transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <img src={o.items[0]?.image} alt="" className="w-11 h-11 rounded-xl object-cover border border-sand/60 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-brown-dark">#{o.id}</p>
                    <p className="text-[11px] text-ink-muted truncate">{o.date}</p>
                  </div>
                </div>
                <StatusBadge status={o.status} />
                <span className="text-sm font-semibold text-brown-dark shrink-0">{formatCurrency(o.subtotal)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions + Support Banner */}
        <div className="xl:col-span-3 flex flex-col gap-4">
          <div className="mm-card p-5 space-y-2.5 flex-1">
            <h2 className="font-serif text-2xl font-semibold text-brown-dark inline-flex items-center gap-1.5 mb-1">
              <Zap className="w-5 h-5 text-gold" /> Quick Actions
            </h2>
            {[
              { label: 'Review Pending Art', to: '/admin/product-approval', icon: ImagePlus },
              { label: 'Manage Artists', to: '/admin/artists', icon: UserCheck },
              { label: 'View All Orders', to: '/admin/orders', icon: ShoppingBag },
              { label: 'Check Reports', to: '/admin/reports', icon: BarChart3 },
            ].map((qa) => {
              const Icon = qa.icon;
              return (
                <Link
                  key={qa.label}
                  to={qa.to}
                  className="flex items-center justify-between rounded-xl bg-ivory-deep hover:bg-beige/70 border border-sand/60 px-3.5 py-2.5 text-xs font-medium text-brown-dark transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon className="w-4 h-4 text-brown-warm" /> {qa.label}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-ink-muted" />
                </Link>
              );
            })}
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#F3E5D4] to-[#E6ECDB] border border-sand/70 p-4 flex items-center justify-between gap-2">
            <BotanicalCornerRight className="w-20 h-20 absolute -left-6 -bottom-4 opacity-35" />
            <div className="relative z-10 space-y-1.5">
              <p className="font-serif text-lg font-semibold text-brown-dark leading-tight">Support Our Artists ♡</p>
              <Link to="/admin/artists" className="inline-flex rounded-full bg-brown-dark text-ivory px-3 py-1 text-[11px] font-medium hover:bg-brown-warm">
                View Details →
              </Link>
            </div>
            <img src="/assets/products/leaf-whispers.jpg" alt="" className="w-14 h-16 rounded-lg object-cover border border-ivory shadow-sm shrink-0 relative z-10" />
          </div>
        </div>
      </div>

      {/* Bottom 2-Column Section */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Artists */}
        <div className="xl:col-span-6 mm-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-brown-dark inline-flex items-center gap-2">
              <Crown className="w-5 h-5 text-gold" /> Artists
            </h2>
            <Link to="/admin/artists" className="text-xs font-medium text-brown-warm hover:underline">View All →</Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
            {artists.slice(0, 5).map((a, idx) => (
              <Link key={a.id} to="/admin/artists" className="group flex flex-col items-center gap-1.5">
                <div className="relative">
                  <ArtistAvatar name={a.name} src={a.avatar} size="lg" />
                  {false && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-gold text-ivory flex items-center justify-center shadow">
                      <Crown className="w-3 h-3" />
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold text-brown-dark truncate max-w-full group-hover:text-brown-warm">{a.name}</p>
                <p className="text-[11px] text-ink-muted">{a.city}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Platform Insights */}
        <div className="xl:col-span-6 mm-card p-5 sm:p-6 space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-brown-dark">Platform Insights</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total Visitors', value: '—', delta: '', icon: Eye, bg: 'bg-[#F5EDE2]' },
              { label: 'Conversion Rate', value: '—', delta: '', icon: TrendingUp, bg: 'bg-sage/60' },
              { label: 'Avg Rating', value: '—', delta: '', icon: Star, bg: 'bg-[#F5E6CC]' },
              { label: 'Happy Customers', value: '—', delta: '', icon: Heart, bg: 'bg-[#F2E0D6]' },
            ].map((tile) => {
              const Icon = tile.icon;
              return (
                <div key={tile.label} className={`${tile.bg} rounded-2xl p-3.5 text-center border border-sand/50 space-y-1`}>
                  <Icon className="w-4 h-4 text-brown-warm mx-auto" />
                  <p className="text-[11px] text-ink-muted leading-tight">{tile.label}</p>
                  <p className="font-serif text-2xl font-semibold text-brown-dark">{tile.value}</p>
                  <p className="text-[10px] font-semibold text-sage-deep">{tile.delta}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
