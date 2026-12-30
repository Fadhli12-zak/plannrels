import React, { useState } from 'react';
import { api, setPreviewMode, setToken } from '../core/api.js';

export function AuthScreen({ onSuccess }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    <main style={{ display: 'grid', placeItems: 'center', minHeight: '100vh', padding: 20 }}>
      <form className="card setup" data-react="1" onSubmit={handleSubmit} style={{ margin: 0 }}>
        <p className="date">2027 PLANNER</p>
        <h1 style={{ marginTop: 6 }}>{mode === 'login' ? 'Welcome back' : 'Create account'}</h1>
        <p className="mute" style={{ marginBottom: 14 }}>
          {mode === 'login'
            ? 'Masuk untuk sinkronisasi otomatis di MacBook & HP (sesi berlaku 7 hari).'
            : 'Daftar langsung aktif tanpa konfirmasi email.'}
        </p>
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
        <div className="row">
          <input
            type="password"
            placeholder="Password (min. 6 karakter)"
            required
            minLength={6}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
        </div>
        {error && (
          <p className="mute" style={{ color: '#b0324a', fontWeight: 700, marginTop: 10 }}>
            {error}
          </p>
        )}
        <div className="row" style={{ marginTop: 14 }}>
          <button type="submit" className="main" disabled={busy} style={{ flex: 1 }}>
            {busy ? 'Memproses…' : mode === 'login' ? 'Masuk' : 'Daftar & Masuk'}
          </button>
        </div>
        <div className="row" style={{ justifyContent: 'center' }}>
          <button
            type="button"
            onClick={() => { setMode(m => (m === 'login' ? 'register' : 'login')); setError(''); }}
            style={{ background: 'transparent', borderColor: 'transparent', boxShadow: 'none', color: 'var(--blue)' }}
          >
            {mode === 'login' ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Masuk'}
          </button>
        </div>
        <div className="row" style={{ justifyContent: 'center', marginTop: 4 }}>
          <button
            type="button"
            onClick={() => {
              setPreviewMode(true);
              onSuccess({ id: 'preview', email: 'preview@local' });
            }}
            style={{ fontSize: 12 }}
          >
            Preview UI (Tanpa Login)
          </button>
        </div>
      </form>
    </main>
  );
}
