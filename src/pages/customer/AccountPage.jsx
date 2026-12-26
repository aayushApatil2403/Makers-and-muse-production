import AccountSecurity from '../../components/common/AccountSecurity';
import Notifications from '../../components/common/Notifications';
import {api} from '../../config/firebase';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Package,
  Heart,
  Sparkles,
  Gift,
  MapPin,
  Bell,
  Shield,
  Settings,
  Trash2,
  HelpCircle,
  LogOut,
  Cookie,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { useCookies } from '../../context/CookieContext';

export default function AccountPage() {
  const { user, updateProfile, logout } = useAuth();
  const { addresses, wishlist, moodboards, savedGiftBoxes, orders, showToast } = useStore();
  const { preferences, setIsManageOpen } = useCookies();
  const navigate = useNavigate();

  const [active, setActive] = useState('profile');
  const [name, setName] = useState(user?.name || '');
  const [city, setCity] = useState(user?.city || '');

  const menu = [
    { id: 'profile', label: 'My Profile', icon: User },
    { id:'messages',label:'Messages',icon:HelpCircle,link:'/messages' },
    { id: 'orders', label: 'My Orders', icon: Package, link: '/orders' },
    { id: 'wishlist', label: 'Wishlist', icon: Heart, link: '/wishlist' },
    { id: 'moodboards', label: 'My Moodboards', icon: Sparkles, link: '/moodboard' },
    { id: 'giftboxes', label: 'My Gift Boxes', icon: Gift },
    { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy Settings', icon: Shield },
    { id: 'settings', label: 'Account Settings', icon: Settings },
    { id: 'support', label: 'Help & Support', icon: HelpCircle, link: '/policies/grievance-and-customer-support' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Account Sidebar */}
        <aside className="lg:col-span-3 mm-card-cream p-4 space-y-1">
          <div className="px-3 py-3 border-b border-sand/60 mb-2">
            <p className="font-serif text-xl font-semibold text-brown-dark">{user?.name || 'Guest Collector'}</p>
            <p className="text-xs text-ink-muted">{user?.email || 'Account'}</p>
          </div>
          {menu.map((item) => {
            const Icon = item.icon;
            if (item.link) {
              return (
                <Link
                  key={item.id}
                  to={item.link}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-ink-muted hover:bg-beige/60 hover:text-brown-dark"
                >
                  <Icon className="w-4 h-4" /> {item.label}
                </Link>
              );
            }
            return (
              <button
                key={item.id}
                onClick={() => setActive(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                  active === item.id ? 'bg-beige text-brown-dark' : 'text-ink-muted hover:bg-beige/60 hover:text-brown-dark'
                }`}
              >
                <Icon className="w-4 h-4" /> {item.label}
              </button>
            );
          })}
          <button
            onClick={async () => { if (!await logout()) return; navigate('/'); }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-[#8B4429] hover:bg-[#F3DFD5]/60 mt-2 border-t border-sand/50 pt-3"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 space-y-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Orders', value: orders.length },
              { label: 'Wishlist', value: wishlist.length },
              { label: 'Moodboards', value: moodboards.length },
              { label: 'Gift Boxes', value: savedGiftBoxes.length },
            ].map((s) => (
              <div key={s.label} className="mm-card p-4 text-center">
                <p className="font-serif text-3xl font-semibold text-brown-dark">{s.value}</p>
                <p className="text-xs text-ink-muted">{s.label}</p>
              </div>
            ))}
          </div>

          {active === 'profile' && (
            <div className="mm-card p-6 space-y-4">
              <h2 className="font-serif text-3xl font-semibold text-brown-dark">My Profile</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mm-label">Full Name</label>
                  <input value={name} onChange={(e) => setName(e.target.value)} className="mm-input" />
                </div>
                <div>
                  <label className="mm-label">City</label>
                  <input value={city} onChange={(e) => setCity(e.target.value)} className="mm-input" />
                </div>
              </div>
              <button
                onClick={async () => {
                  const result = await updateProfile({ name, city });
                  showToast(result?.error || 'Profile updated.');
                }}
                className="mm-btn-primary"
              >
                Save Changes
              </button>
            </div>
          )}

          {active === 'addresses' && (
            <div className="mm-card p-6 space-y-3">
              <h2 className="font-serif text-3xl font-semibold text-brown-dark">Saved Addresses</h2>
              {addresses.map((a) => (
                <div key={a.id} className="rounded-2xl bg-cream/60 border border-sand/60 p-4 text-sm">
                  <p className="font-semibold text-brown-dark">{a.name} · {a.phone}</p>
                  <p className="text-xs text-ink-muted mt-0.5">{a.line1}, {a.city}, {a.state} {a.pincode}</p>
                </div>
              ))}
            </div>
          )}

          {active === 'giftboxes' && (
            <div className="mm-card p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-3xl font-semibold text-brown-dark">My Gift Boxes</h2>
                <Link to="/gift-box" className="mm-btn-secondary py-1.5 px-4 text-xs">Build New Box</Link>
              </div>
              {savedGiftBoxes.length === 0 ? (
                <p className="text-sm text-ink-muted">You haven’t built a custom gift box yet.</p>
              ) : (
                savedGiftBoxes.map((b) => (
                  <div key={b.id} className="rounded-2xl bg-cream/60 border border-sand/60 p-4 flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-sm text-brown-dark">{b.title}</p>
                      <p className="text-xs text-ink-muted">{b.meta?.packaging}</p>
                    </div>
                    <span className="font-semibold text-sm text-brown-dark">₹{b.price.toLocaleString('en-IN')}</span>
                  </div>
                ))
              )}
            </div>
          )}

          {active === 'notifications' && <Notifications/>}

          {(active === 'privacy' || active === 'settings') && (
            <div className="mm-card p-6 space-y-5">
              <h2 className="font-serif text-3xl font-semibold text-brown-dark">
                {active === 'privacy' ? 'Privacy & Cookie Settings' : 'Account Settings'}
              </h2>
              {active==="settings"&&<AccountSecurity/>}
              <div className="rounded-2xl bg-cream/70 border border-sand/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Cookie className="w-5 h-5 text-brown-warm mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-sm text-brown-dark">Manage Cookie Preferences</p>
                    <p className="text-xs text-ink-muted">
                      Essential: On · Functional: {preferences?.functional ? 'Allowed' : 'Off'} · Analytics: {preferences?.analytics ? 'Allowed' : 'Off'}
                    </p>
                  </div>
                </div>
                <button onClick={() => setIsManageOpen(true)} className="mm-btn-secondary py-2 px-4 text-xs shrink-0">
                  Update Preferences
                </button>
              </div>

              <div className="rounded-2xl bg-[#F3DFD5]/55 border border-[#DFB9AA] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-sm text-[#8B4429]">Delete Account Request</p>
                  <p className="text-xs text-ink-muted">Submit a request to erase your account.</p>
                </div>
                <button
                  onClick={async () => {try{await api('/deletion-request',{});showToast('Deletion requested')}catch(e){showToast(e.message,'neutral')}}}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#8B4429]/40 px-4 py-2 text-xs font-medium text-[#8B4429] hover:bg-[#F3DFD5]"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Request Deletion
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
