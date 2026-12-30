import React, { useEffect, useState } from 'react';
import { AuthScreen } from './components/AuthScreen.jsx';
import { api, getToken, isPreviewMode, setPreviewMode, setToken } from './core/api.js';
import { mountPlanner } from './core/app.js';

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (isPreviewMode()) {
      setUser({ id: 'preview', email: 'preview@local' });
      setChecking(false);
      return;
    }
    const token = getToken();
    if (!token) { setChecking(false); return; }
    api.me()
      .then(res => setUser(res.user))
      .catch(() => setToken(''))
      .finally(() => setChecking(false));
  }, []);

  useEffect(() => {
    if (!user) return;
    window.plannerLogout = () => {
      setToken('');
      setPreviewMode(false);
      location.reload();
    };
    let cleanup = null;
    mountPlanner(user).then(fn => { cleanup = fn; });
    return () => { if (typeof cleanup === 'function') cleanup(); };
  }, [user]);

  if (checking) {
    return (
      <main style={{ display: 'grid', placeItems: 'center', minHeight: '100vh', padding: 20 }}>
        <div className="card">Opening your planner…</div>
      </main>
    );
  }

  if (!user) {
    return <AuthScreen onSuccess={u => setUser(u)} />;
  }

  return (
    <>
      <div id="note" role="status"></div>
      <div id="app">
        <main><div className="card">Opening your planner…</div></main>
      </div>
    </>
  );
}
