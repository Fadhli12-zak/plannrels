import React, { useState } from 'react';
import { api, setToken } from '../core/api.js';

export function AuthScreen({ onSuccess }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = mode === 'login'
        ? await api.login(email.trim(), password)
        : await api.register(email.trim(), password);
      setToken(res.token);
      onSuccess(res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: 20 }}>
      <form className="card setup" data-react="1" onSubmit={handleSubmit} style={{ margin: 0 }}>
        <p className="date">PLANNER</p>
        <h1 style={{ marginTop: 6, marginBottom: 14 }}>{mode === 'login' ? 'Welcome back' : 'Create account'}</h1>
        <div className="row">
          <input
            type="email"
            placeholder="Email"
            required
            autoComplete="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
        </div>
        <div className="row" style={{ position: 'relative' }}>
          <input
            type={showPass ? 'text' : 'password'}
            placeholder="Password (min. 6 characters)"
            required
            minLength={6}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            value={password}
            onChange={e => setPassword(e.target.value)}
            style={{ paddingRight: 42 }}
          />
          <button
            type="button"
            onClick={() => setShowPass(s => !s)}
            aria-label={showPass ? 'Hide password' : 'Show password'}
            style={{
              position: 'absolute',
              right: 8,
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'transparent',
              border: 'none',
              boxShadow: 'none',
              padding: 4,
              display: 'grid',
              placeItems: 'center',
              color: 'var(--mute)'
            }}
          >
            {showPass ? (
              <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
        {error && (
          <p className="mute" style={{ color: '#b0324a', fontWeight: 700, marginTop: 10 }}>
            {error}
          </p>
        )}
        <div className="row" style={{ marginTop: 14 }}>
          <button type="submit" className="main" disabled={busy} style={{ flex: 1 }}>
            {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </div>
        <div className="row" style={{ justifyContent: 'center' }}>
          <button
            type="button"
            onClick={() => { setMode(m => (m === 'login' ? 'register' : 'login')); setError(''); }}
            style={{ background: 'transparent', borderColor: 'transparent', boxShadow: 'none', color: 'var(--blue)' }}
          >
            {mode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </button>
        </div>
      </form>
    </main>
  );
}
