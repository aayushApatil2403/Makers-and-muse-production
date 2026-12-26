import React, { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  CheckSquare,
  ShoppingBag,
  Percent,
  ShieldAlert,
  Tag,
  MessageSquare,
  Star,
  BarChart3,
  Grid,
  Settings,
  HelpCircle,
  LogOut,
  Search,
  Bell,
  Menu,
  X,
  ArrowLeft,
} from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import { BotanicalCornerRight } from '../components/common/BotanicalDecor';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/customers', label: 'Customer Management', icon: Users },
  { to: '/admin/artists', label: 'Artists & Verification', icon: UserCheck },
  { to: '/admin/product-approval', label: 'Product Approval', icon: CheckSquare },
  { to: '/admin/finance', label: 'Refunds and Settlements', icon: ShoppingBag },
  { to: '/admin/payments', label: 'SBI Payment Review', icon: ShoppingBag },
  { to: '/admin/orders', label: 'Order Management', icon: ShoppingBag },
  { to: '/admin/commissions', label: 'Commission Management', icon: Percent },
  { to: '/admin/complaints', label: 'Refund & Complaints', icon: ShieldAlert },
  { to: '/admin/coupons', label: 'Coupon & Promotion', icon: Tag },
  { to: '/admin/chat', label: 'Chat Management', icon: MessageSquare },
  { to: '/admin/reviews', label: 'Reviews & Ratings', icon: Star },
  { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { to: '/admin/categories', label: 'Categories', icon: Grid },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
  { to: '/admin/support', label: 'Help & Support', icon: HelpCircle },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const { user, logout } = useAuth();
  const { conversations, products } = useStore();
  const navigate = useNavigate();

  const unreadChats = conversations.reduce((s, c) => s + (c.unreadCount || 0), 0);
  const pendingProducts = products.filter((p) => p.approvalStatus === 'Pending').length;

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    if (globalSearch.trim()) {
      navigate(`/admin/orders?q=${encodeURIComponent(globalSearch.trim())}`);
    }
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full p-3.5">
      <div className="px-2 pb-4 pt-1 flex items-center justify-between">
        <BrandLogo variant="full" size="md" to="/admin" />
        <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 text-brown-dark">
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto no-scrollbar pr-0.5">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const badge =
            item.to === '/admin/chat' && unreadChats > 0
              ? unreadChats
              : item.to === '/admin/product-approval' && pendingProducts > 0
              ? pendingProducts
              : null;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-[13px] font-medium transition-all ${
                  isActive
                    ? 'bg-beige text-brown-dark shadow-sm'
                    : 'text-ink-muted hover:bg-cream hover:text-brown-dark'
                }`
              }
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {badge && (
                <span className="w-5 h-5 rounded-full bg-brown-dark text-ivory text-[10px] font-semibold flex items-center justify-center shrink-0">
                  {badge}
                </span>
              )}
            </NavLink>
          );
        })}

        <button
          onClick={async () => {
            if (!await logout()) return;
            navigate('/login');
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-[#8B4429] hover:bg-[#F3DFD5]/60 mt-1"
        >
          <LogOut className="w-4 h-4 shrink-0" /> Logout
        </button>
      </nav>

      {/* Bottom quote card matching Admin reference screenshot */}
      <div className="mt-3 relative overflow-hidden rounded-2xl bg-cream/90 border border-sand/70 p-3.5">
        <BotanicalCornerRight className="w-20 h-20 absolute -right-4 -bottom-4 opacity-50" />
        <p className="font-serif text-base font-semibold text-brown-dark leading-tight relative">
          Create. Share. Inspire.
        </p>
        <p className="text-[11px] text-ink-muted mt-1 relative">
          Together, let&apos;s grow the art community. ♡
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FCF6EE]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-[#FBF2E6] border-r border-sand/60 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-brown-dark/40" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] bg-[#FBF2E6] h-full shadow-elevated z-10">
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar matching Admin reference screenshot */}
        <header className="sticky top-0 z-30 h-16 bg-[#FFFBF5]/90 backdrop-blur-md border-b border-sand/60 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-9 h-9 rounded-full hover:bg-cream flex items-center justify-center text-brown-dark shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <form onSubmit={handleGlobalSearch} className="relative flex-1 max-w-md hidden sm:block">
              <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-2.5" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search orders..."
                className="w-full rounded-full bg-cream/80 border border-sand/70 pl-10 pr-4 py-1.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-gold focus:bg-[#FFFDF9]"
              />
            </form>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link to="/" className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-brown-warm bg-cream border border-sand/70 px-3 py-1.5 rounded-full hover:bg-beige">
              <ArrowLeft className="w-3.5 h-3.5" /> Storefront
            </Link>
            <Link to="/admin/complaints" aria-label="Review complaints" className="relative w-9 h-9 rounded-full bg-[#FFFDF9] border border-sand/70 flex items-center justify-center text-brown-dark hover:bg-cream">
              <Bell className="w-4 h-4" />

            </Link>
            <div className="flex items-center gap-2 rounded-full bg-[#FFFDF9] border border-sand/70 pl-1.5 pr-3 py-1">
              <div className="w-7 h-7 rounded-full bg-brown-dark text-ivory text-xs font-semibold flex items-center justify-center">
                {user?.initials || 'A'}
              </div>
              <span className="text-xs font-medium text-brown-dark hidden sm:inline">Admin</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
