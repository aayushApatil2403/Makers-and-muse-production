import Agreement from '../../components/common/Agreement';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import {
  BotanicalCornerLeft,
  BotanicalCornerRight,
} from '../../components/common/BotanicalDecor';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';

export default function SignupPage() {
  const { signup, user } = useAuth();
  const { showToast } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'customer',
    acceptedTerms: false, // Must NOT be preselected
    marketingConsent: false, // Must NOT be preselected
  });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 8)
      return setError('Password must be at least 8 characters.');
    if (form.password !== form.confirmPassword)
      return setError('Passwords do not match.');
    if (!form.acceptedTerms)
      return setError(
        'Please accept the Terms & Conditions and Privacy Policy.',
      );

    if (form.role === 'artist' && !form.artistAgreement)
      return setError('Please read and accept the artist agreement.');
    const res = await signup(form);
    if (!res.ok) return setError(res.error);
  };
  React.useEffect(() => {
    if (user) navigate(user.role === 'artist' ? '/artist' : '/');
  }, [user]);
  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 relative overflow-hidden bg-ivory">
      <BotanicalCornerLeft className="w-48 h-72 fixed left-0 bottom-0 opacity-35" />
      <BotanicalCornerRight className="w-44 h-56 fixed right-0 top-0 opacity-35" />

      <div className="relative z-10 w-full max-w-lg rounded-3xl bg-[#FFFDF9]/95 backdrop-blur-sm border border-sand shadow-elevated p-6 sm:p-8 space-y-5 animate-fade-up">
        <div className="text-center space-y-1.5">
          <div className="flex justify-center">
            <BrandLogo variant="full" size="md" />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-brown-dark pt-1">
            Create Account
          </h1>
          <p className="text-xs text-ink-muted">
            Join our handmade community as a Collector or Independent Artist.
          </p>
        </div>

        {/* Account Type */}
        <div className="grid grid-cols-2 gap-2.5">
          {[
            {
              value: 'customer',
              label: 'Customer Account',
              desc: 'Shop & curate art',
            },
            {
              value: 'artist',
              label: 'Artist / Seller',
              desc: 'Showcase & sell craft',
            },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  role: opt.value,
                  artistAgreement:
                    form.role === opt.value && form.artistAgreement,
                })
              }
              className={`rounded-2xl border p-3 text-left transition-all ${
                form.role === opt.value
                  ? 'bg-cream border-brown-dark'
                  : 'bg-[#FFFDF9] border-sand hover:bg-cream/40'
              }`}
            >
              <p className="text-xs font-semibold text-brown-dark">
                {opt.label}
              </p>
              <p className="text-[11px] text-ink-muted">{opt.desc}</p>
            </button>
          ))}
        </div>

        {error && (
          <div className="rounded-xl bg-[#F3DFD5] border border-[#DFB9AA] px-3.5 py-2.5 text-xs text-[#8B4429]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="mm-label">Full Name</label>
              <input
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Your full name"
                className="mm-input"
              />
            </div>
            <div>
              <label className="mm-label">Mobile Number</label>
              <input
                required
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="10-digit mobile"
                className="mm-input"
              />
            </div>
          </div>

          <div>
            <label className="mm-label">Email Address</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="mm-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="mm-label">Password</label>
              <div className="relative">
                <input
                  required
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  placeholder="Min. 8 chars"
                  className="mm-input pr-9"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-2.5 top-2.5 text-ink-muted"
                >
                  {showPass ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
            <div>
              <label className="mm-label">Confirm Password</label>
              <input
                required
                type={showPass ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={(e) =>
                  setForm({ ...form, confirmPassword: e.target.value })
                }
                placeholder="Repeat password"
                className="mm-input"
              />
            </div>
          </div>

          {form.role === 'artist' && (
            <Agreement
              artist
              onChange={(checked) =>
                setForm((prev) => ({ ...prev, artistAgreement: checked }))
              }
            />
          )}
          {/* Mandatory & Optional Consent Checkboxes — NEITHER preselected */}
          <div className="space-y-2.5 pt-1 text-xs text-ink-muted">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={form.acceptedTerms}
                onChange={(e) =>
                  setForm({ ...form, acceptedTerms: e.target.checked })
                }
                className="mt-0.5 accent-[#422719]"
              />
              <span>
                <strong className="text-brown-dark">Required:</strong> I have
                read and agree to the{' '}
                <Link
                  target="_blank"
                  rel="noopener"
                  to="/policies/terms-and-conditions"
                  className="underline text-brown-warm"
                >
                  Terms &amp; Conditions
                </Link>{' '}
                and{' '}
                <Link
                  target="_blank"
                  rel="noopener"
                  to="/policies/privacy-policy"
                  className="underline text-brown-warm"
                >
                  Privacy Policy
                </Link>
                .
              </span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={form.marketingConsent}
                onChange={(e) =>
                  setForm({ ...form, marketingConsent: e.target.checked })
                }
                className="mt-0.5 accent-[#422719]"
              />
              <span>
                <strong>Optional:</strong> Send me occasional studio letters,
                curated gift guides, and new artwork drops.
              </span>
            </label>
          </div>

          <button type="submit" className="mm-btn-primary w-full py-3 mt-1">
            Create {form.role === 'artist' ? 'Artist' : 'Customer'} Account{' '}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-ink-muted">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-brown-dark hover:underline"
          >
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
}
