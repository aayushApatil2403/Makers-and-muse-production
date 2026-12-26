import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, KeyRound, Smartphone } from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import {
  BotanicalCornerLeft,
  BotanicalCornerRight,
} from '../../components/common/BotanicalDecor';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';

export default function LoginPage() {
  const { loginWithCredentials, google, reset, user } = useAuth();
  const { showToast } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  const [role, setRole] = useState(location.state?.requiredRole || 'customer');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(false);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');

  const routeAfterLogin = (r) => {
    if (r === 'admin') navigate('/admin');
    else if (r === 'artist') navigate('/artist');
    else navigate('/');
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const res = await loginWithCredentials(
      identifier,
      password,
      role,
      remember,
    );
    if (!res.ok) return setError(res.error);
  };
  React.useEffect(() => {
    if (user) routeAfterLogin(user.role);
  }, [user]);
  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 relative overflow-hidden bg-ivory">
      <BotanicalCornerLeft className="w-48 h-72 fixed left-0 bottom-0 opacity-35" />
      <BotanicalCornerRight className="w-44 h-56 fixed right-0 top-0 opacity-35" />

      <div className="relative z-10 w-full max-w-md rounded-3xl bg-[#FFFDF9]/95 backdrop-blur-sm border border-sand shadow-elevated p-6 sm:p-8 space-y-6 animate-fade-up">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <BrandLogo variant="full" size="lg" />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-brown-dark pt-1">
            Welcome Back
          </h1>
          <p className="text-xs text-ink-muted">
            Sign in to explore handmade art, manage your studio, or curate the
            marketplace.
          </p>
        </div>

        <button
          className="mm-btn-primary w-full"
          onClick={async () => {
            const r = await google();
            if (!r.ok) setError(r.error);
          }}
        >
          Continue with Google
        </button>
        {error && (
          <div className="rounded-xl bg-[#F3DFD5] border border-[#DFB9AA] px-3.5 py-2.5 text-xs text-[#8B4429]">
            {error}
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div>
            <label className="mm-label">Email</label>
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="you@example.com"
              className="mm-input"
              required
            />
          </div>
          <div>
            <label className="mm-label">Password</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="mm-input pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-2.5 text-ink-muted hover:text-brown-dark"
                aria-label="Toggle password visibility"
              >
                {showPass ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs">
            <label className="inline-flex items-center gap-2 text-ink-muted cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="accent-[#422719]"
              />
              Remember Me
            </label>
            <button
              type="button"
              onClick={async () => {
                const r = await reset(identifier);
                if (r.ok) showToast('Check your email for reset instructions.');
                else setError(r.error);
              }}
              className="text-brown-warm hover:underline"
            >
              Forgot Password?
            </button>
          </div>
          <button type="submit" className="mm-btn-primary w-full py-3">
            Login <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-ink-muted">
          Don&apos;t have an account?{' '}
          <Link
            to="/signup"
            className="font-semibold text-brown-dark hover:underline"
          >
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}
