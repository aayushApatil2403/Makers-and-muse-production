import React, { createContext, useContext, useState } from 'react';

const CookieContext = createContext(null);
const COOKIE_KEY = 'mm_cookie_preferences_v1';

export function CookieProvider({ children }) {
  const [preferences, setPreferences] = useState(() => {
    try {
      const saved = localStorage.getItem(COOKIE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isManageOpen, setIsManageOpen] = useState(false);

  const savePreferences = (prefs) => {
    const normalized = {
      essential: true, // Always required
      functional: Boolean(prefs.functional),
      analytics: Boolean(prefs.analytics),
      savedAt: new Date().toISOString(),
    };
    setPreferences(normalized);
    localStorage.setItem(COOKIE_KEY, JSON.stringify(normalized));
    setIsManageOpen(false);
  };

  const acceptAll = () => savePreferences({ functional: true, analytics: true });
  const rejectOptional = () => savePreferences({ functional: false, analytics: false });

  return (
    <CookieContext.Provider
      value={{
        preferences,
        hasConsented: Boolean(preferences),
        isManageOpen,
        setIsManageOpen,
        acceptAll,
        rejectOptional,
        savePreferences,
      }}
    >
      {children}
    </CookieContext.Provider>
  );
}

export const useCookies = () => {
  const ctx = useContext(CookieContext);
  if (!ctx) throw new Error('useCookies must be used inside CookieProvider');
  return ctx;
};
