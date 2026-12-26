import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, ShieldCheck, X } from 'lucide-react';
import { useCookies } from '../../context/CookieContext';

export default function CookieConsent() {
  const { hasConsented, preferences, isManageOpen, setIsManageOpen, acceptAll, rejectOptional, savePreferences } = useCookies();
  const [functional, setFunctional] = useState(preferences?.functional ?? false);
  const [analytics, setAnalytics] = useState(preferences?.analytics ?? false);

  useEffect(() => {
    if (isManageOpen) {
      setFunctional(preferences?.functional ?? false);
      setAnalytics(preferences?.analytics ?? false);
    }
  }, [isManageOpen, preferences]);

  if (hasConsented && !isManageOpen) return null;

  return (
    <>
      {/* First-visit banner */}
      {!hasConsented && !isManageOpen && (
        <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-4xl animate-fade-up">
          <div className="rounded-3xl bg-[#FFFDF9]/95 backdrop-blur-md border border-sand shadow-elevated p-5 md:p-6">
            <div className="flex flex-col md:flex-row md:items-center gap-4 justify-between">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-cream flex items-center justify-center shrink-0">
                  <Cookie className="w-5 h-5 text-brown-warm" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-semibold text-brown-dark">Your Privacy &amp; Cookie Choices</h3>
                  <p className="text-xs md:text-sm text-ink-muted leading-relaxed mt-0.5">
                    We use essential cookies to keep your cart and session working, and optional cookies only with your consent. Read our{' '}
                    <Link to="/policies/cookie-policy" className="underline text-brown-warm hover:text-brown-dark">
                      Cookie Policy
                    </Link>
                    .
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button onClick={() => setIsManageOpen(true)} className="mm-btn-ghost text-xs px-3.5 py-2 border border-sand">
                  Manage Preferences
                </button>
                <button onClick={rejectOptional} className="mm-btn-secondary text-xs px-4 py-2">
                  Reject Optional
                </button>
                <button onClick={acceptAll} className="mm-btn-primary text-xs px-4 py-2">
                  Accept All
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manage Preferences Modal */}
      {isManageOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brown-dark/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[#FFFDF9] border border-sand shadow-elevated p-6 animate-fade-up">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-brown-warm" />
                <h3 className="font-serif text-2xl font-semibold text-brown-dark">Cookie Preferences</h3>
              </div>
              <button
                onClick={() => setIsManageOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-cream flex items-center justify-center text-ink-muted"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-ink-muted mb-5">
              Choose which optional categories you consent to. Essential storage stays enabled so the site functions properly. Preferences persist locally via <code className="text-xs bg-cream px-1.5 py-0.5 rounded">localStorage</code>.
            </p>

            <div className="space-y-3 mb-6">
              <div className="rounded-2xl bg-cream/70 border border-sand/60 p-4 flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-sm text-brown-dark">Essential Cookies</p>
                  <p className="text-xs text-ink-muted mt-0.5">Required for cart, wishlist, navigation, and remembering your consent choice.</p>
                </div>
                <span className="mm-badge-sage shrink-0">Always On</span>
              </div>

              <label className="rounded-2xl bg-ivory-deep/60 border border-sand/60 p-4 flex items-start justify-between gap-3 cursor-pointer">
                <div>
                  <p className="font-medium text-sm text-brown-dark">Functional Cookies</p>
                  <p className="text-xs text-ink-muted mt-0.5">Remembers moodboard layout preferences and personalised gift discovery hints.</p>
                </div>
                <input
                  type="checkbox"
                  checked={functional}
                  onChange={(e) => setFunctional(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#422719] rounded"
                />
              </label>

              <label className="rounded-2xl bg-ivory-deep/60 border border-sand/60 p-4 flex items-start justify-between gap-3 cursor-pointer">
                <div>
                  <p className="font-medium text-sm text-brown-dark">Analytics Cookies</p>
                  <p className="text-xs text-ink-muted mt-0.5">Helps us understand aggregate storefront usage. Remains off unless opted in.</p>
                </div>
                <input
                  type="checkbox"
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#422719] rounded"
                />
              </label>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <button onClick={rejectOptional} className="mm-btn-secondary text-xs px-4 py-2">
                Reject Optional
              </button>
              <button onClick={() => savePreferences({ functional, analytics })} className="mm-btn-primary text-xs px-5 py-2">
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
