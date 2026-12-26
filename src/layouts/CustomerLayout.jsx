import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingCart,
  Menu,
  X,
  User,
  LogOut,
  LayoutDashboard,
  Palette,
  Package,
  Gift,
  Sparkles,
} from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import Footer from '../components/common/Footer';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore' },
  { to: '/artists', label: 'Artists' },
  { to: '/about', label: 'About' },
];

export default function CustomerLayout() {
  const { user, isAuthenticated, logout } = useAuth();
  const { cart, wishlist } = useStore();
  const [searchText, setSearchText] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(searchText.trim() ? `/explore?q=${encodeURIComponent(searchText.trim())}` : '/explore');
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      {/* Top Navbar matching reference screenshot */}
      <header className="sticky top-0 z-40 px-3 sm:px-5 pt-3">
        <div className="max-w-7xl mx-auto rounded-2xl bg-[#FFFBF5]/92 backdrop-blur-md border border-sand/70 shadow-soft px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Left: Brand Logo */}
          <BrandLogo variant="mark" size="md" />

          {/* Center: Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-6">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `relative py-1 text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive ? 'text-brown-dark' : 'text-ink-muted hover:text-brown-dark'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {link.label}
                    {isActive && (
                      <span className="absolute -bottom-0.5 left-0 right-0 h-0.5 rounded-full bg-gold" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right: Search + Icons + Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            <form onSubmit={handleSearch} className="hidden md:flex items-center relative">
              <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search artworks, artists..."
                className="w-44 xl:w-56 rounded-full bg-cream/75 border border-sand/70 pl-9 pr-3.5 py-1.5 text-xs text-ink placeholder:text-ink-muted/80 focus:outline-none focus:border-gold focus:bg-[#FFFDF9] transition-all"
              />
            </form>

            <Link
              to="/wishlist"
              className="relative w-9 h-9 rounded-full flex items-center justify-center text-brown-dark hover:bg-cream transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-[18px] h-[18px]" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-gold text-ivory text-[10px] font-semibold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              className="relative w-9 h-9 rounded-full flex items-center justify-center text-brown-dark hover:bg-cream transition-colors"
              aria-label="Shopping Cart"
            >
              <ShoppingCart className="w-[18px] h-[18px]" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-brown-dark text-ivory text-[10px] font-semibold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileOpen((v) => !v)}
                className="w-9 h-9 rounded-full bg-brown-dark text-ivory text-xs font-semibold flex items-center justify-center shadow-sm hover:bg-brown-warm transition-colors"
                aria-label="Profile Menu"
              >
                {isAuthenticated ? user.initials || 'M' : <User className="w-4 h-4" />}
              </button>

              {profileOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                  <div className="absolute right-0 mt-2 w-60 z-20 rounded-2xl bg-[#FFFDF9] border border-sand shadow-elevated p-2 animate-fade-up">
                    {isAuthenticated ? (
                      <>
                        <div className="px-3 py-2 border-b border-sand/50 mb-1">
                          <p className="text-sm font-semibold text-brown-dark truncate">{user.name}</p>
                          <p className="text-xs text-ink-muted capitalize">{user.role}</p>
                        </div>
                        <Link
                          to="/account"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-ink hover:bg-cream"
                        >
                          <User className="w-4 h-4 text-brown-warm" /> My Account
                        </Link>
                        <Link
                          to="/orders"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-ink hover:bg-cream"
                        >
                          <Package className="w-4 h-4 text-brown-warm" /> My Orders
                        </Link>
                        <Link
                          to="/moodboard"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-ink hover:bg-cream"
                        >
                          <Sparkles className="w-4 h-4 text-brown-warm" /> Moodboards
                        </Link>
                        <Link
                          to="/gift-box"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-ink hover:bg-cream"
                        >
                          <Gift className="w-4 h-4 text-brown-warm" /> Gift Box Builder
                        </Link>
                        <Link
                          to="/artist"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-ink hover:bg-cream"
                        >
                          <Palette className="w-4 h-4 text-brown-warm" /> Artist Dashboard
                        </Link>
                        <Link
                          to="/admin"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-ink hover:bg-cream"
                        >
                          <LayoutDashboard className="w-4 h-4 text-brown-warm" /> Admin Dashboard
                        </Link>
                        <button
                          onClick={async () => {
                            if (!await logout()) return;
                            setProfileOpen(false);
                            navigate('/');
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 mt-1 border-t border-sand/50 rounded-b-xl text-sm text-[#8B4429] hover:bg-[#F3DFD5]/60"
                        >
                          <LogOut className="w-4 h-4" /> Logout
                        </button>
                      </>
                    ) : (
                      <>
                        <Link
                          to="/login"
                          onClick={() => setProfileOpen(false)}
                          className="block px-3 py-2 rounded-xl text-sm font-medium text-brown-dark hover:bg-cream"
                        >
                          Sign In
                        </Link>
                        <Link
                          to="/signup"
                          onClick={() => setProfileOpen(false)}
                          className="block px-3 py-2 rounded-xl text-sm text-ink-muted hover:bg-cream"
                        >
                          Create Account
                        </Link>
                        <div className="border-t border-sand/50 mt-1 pt-1">
                          <Link
                            to="/moodboard"
                            onClick={() => setProfileOpen(false)}
                            className="block px-3 py-2 rounded-xl text-sm text-ink hover:bg-cream"
                          >
                            Moodboards
                          </Link>
                          <Link
                            to="/gift-box"
                            onClick={() => setProfileOpen(false)}
                            className="block px-3 py-2 rounded-xl text-sm text-ink hover:bg-cream"
                          >
                            Gift Box Builder
                          </Link>
                          <Link
                            to="/orders"
                            onClick={() => setProfileOpen(false)}
                            className="block px-3 py-2 rounded-xl text-sm text-ink hover:bg-cream"
                          >
                            My Orders
                          </Link>
                        </div>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>

            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden w-9 h-9 rounded-full flex items-center justify-center text-brown-dark hover:bg-cream"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden max-w-7xl mx-auto mt-2 rounded-2xl bg-[#FFFDF9] border border-sand shadow-elevated p-4 animate-fade-up">
            <form onSubmit={handleSearch} className="relative mb-3">
              <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search artworks, artists..."
                className="mm-input pl-10 rounded-full"
              />
            </form>
            <div className="grid grid-cols-2 gap-1.5">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-xl text-sm font-medium ${
                      isActive ? 'bg-beige text-brown-dark' : 'text-ink-muted hover:bg-cream'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <Link to="/moodboard" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl text-sm text-ink-muted hover:bg-cream">
                Moodboards
              </Link>
              <Link to="/gift-box" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl text-sm text-ink-muted hover:bg-cream">
                Gift Box Builder
              </Link>
              <Link to="/orders" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl text-sm text-ink-muted hover:bg-cream">
                My Orders
              </Link>
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl text-sm font-medium text-brown-warm hover:bg-cream">
                {isAuthenticated ? 'My Account' : 'Sign In'}
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}
