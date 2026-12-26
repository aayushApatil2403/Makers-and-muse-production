import React, { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  ShoppingBag,
  Sparkles,
  Wallet,
  UserCircle,
  MessageSquare,
  Bell,
  Settings,
  FileText,
  HelpCircle,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  ArrowLeft,
} from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import { BotanicalCornerRight } from '../components/common/BotanicalDecor';
import { useAuth } from '../context/AuthContext';

const ARTIST_NAV = [
  { to: '/artist', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/artist/products', label: 'My Products', icon: Package },
  { to: '/artist/products/new', label: 'Add Product', icon: PlusCircle },
  { to: '/artist/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/artist/custom-requests', label: 'Custom Requests', icon: Sparkles },
  { to: '/artist/earnings', label: 'Earnings', icon: Wallet },
  { to: '/artist/profile', label: 'Artist Profile', icon: UserCircle },
  { to: '/artist/verification', label: 'Verification', icon: ShieldCheck },
  { to: '/artist/messages', label: 'Customer Chat', icon: MessageSquare },
  { to: '/artist/notifications', label: 'Notifications', icon: Bell },
  { to: '/artist/settings', label: 'Settings', icon: Settings },
  { to: '/policies/artist-and-seller-policy', label: 'Seller Terms', icon: FileText },
  { to: '/artist/support', label: 'Help & Support', icon: HelpCircle },
];

export default function ArtistLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const SidebarContent = () => (
    <div className="flex flex-col h-full p-4">
      <div className="px-2 pb-5 pt-1 flex items-center justify-between">
        <BrandLogo variant="full" size="md" to="/artist" />
        <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 text-brown-dark">
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto no-scrollbar pr-1">
        {ARTIST_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-beige text-brown-dark shadow-sm'
                    : 'text-ink-muted hover:bg-cream hover:text-brown-dark'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-4 space-y-2 pt-3 border-t border-sand/60">
        <div className="relative overflow-hidden rounded-2xl bg-cream border border-sand/60 p-3.5">
          <BotanicalCornerRight className="w-20 h-20 absolute -right-4 -bottom-4" />
          <p className="font-serif text-base font-semibold text-brown-dark leading-tight relative">
            Craft. Share. Inspire.
          </p>
          <p className="text-[11px] text-ink-muted mt-1 relative">
            Your handmade studio, supported gently.
          </p>
        </div>

        <button
          onClick={async () => {
            if (!await logout()) return;
            navigate('/login');
          }}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-sm text-[#8B4429] hover:bg-[#F3DFD5]/60 font-medium"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-ivory">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-[#FBF3E8] border-r border-sand/60 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-brown-dark/40" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] bg-[#FBF3E8] h-full shadow-elevated z-10">
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-[#FFFBF5]/90 backdrop-blur-md border-b border-sand/60 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-9 h-9 rounded-full hover:bg-cream flex items-center justify-center text-brown-dark"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-brown-warm hover:text-brown-dark bg-cream px-3 py-1.5 rounded-full border border-sand/60">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Store
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/artist/notifications" className="relative w-9 h-9 rounded-full bg-cream flex items-center justify-center text-brown-dark hover:bg-beige">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-[#B25438]" />
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-brown-dark text-ivory text-xs font-semibold flex items-center justify-center">
                {user?.initials || 'P'}
              </div>
              <span className="hidden md:block text-sm font-medium text-brown-dark">{user?.name || 'Artist'}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
