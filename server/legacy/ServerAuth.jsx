import React, { useEffect, useState } from 'react';

async function request(path, data) {
  try {
    const response = await fetch('/api/auth/' + path, {
      method: !data ? 'GET' : path === 'profile' ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return await response.json();
  } catch {
    return { ok: false, error: 'Cannot reach the account server. Please try again.' };
  }
}

export default function ServerAuth({ context: Context, children }) {
  const [user, setUser] = useState();
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    request('session').then(result => {
      if (active) result.ok ? setUser(result.user) : setError(result.error);
    });
    return () => { active = false; };
  }, []);

  async function change(path, data) {
    const result = await request(path, data);
    if (result.ok) setUser(result.user);
    return result;
  }

  if (error) return <main className="p-8">{error} <button onClick={() => location.reload()}>Retry</button></main>;
  if (user === undefined) return <main className="p-8">Loading account…</main>;
  return (
    <Context.Provider value={{
      user,
      isAuthenticated: Boolean(user),
      signup: ({ confirmPassword, ...data }) => change('signup', data),
      loginWithCredentials: (identifier, password, role, remember) =>
        change('login', { identifier, password, role, remember }),
      updateProfile: data => change('profile', data),
      logout: async () => {
        const result = await change('logout', {});
        if (!result.ok) window.alert('Sign out failed. ' + result.error);
        return result.ok;
      },
    }}>
      {children}
    </Context.Provider>
  );
}
