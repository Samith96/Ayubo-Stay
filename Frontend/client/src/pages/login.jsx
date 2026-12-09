import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import './Login.css';

export default function Login() {
  const nav = useNavigate();
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', email: '', password: '', hotelName: '', city: '' });
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const isLogin = mode === 'login';

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      const { token } = isLogin ? await api.login(f) : await api.register(f);
      localStorage.setItem('token', token);
      nav('/dashboard');
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setErr('');
    setMode(isLogin ? 'register' : 'login');
  };

  return (
    <main className="auth">
      <section className="auth-pitch">
        <h1>Fix it before they review it.</h1>
        <p>
          Guests scan a QR code in their room, ask for what they need, and tell you how the stay
          is going. You respond while they are still in the building.
        </p>

        {/* Decorative preview of what the dashboard feels like */}
        <div className="auth-preview" aria-hidden="true">
          <div className="auth-ping">
            <span className="auth-dot warn" />
            <div>
              <strong>Room 214 · Extra towels</strong>
              <small>Requested just now</small>
            </div>
          </div>
          <div className="auth-ping">
            <span className="auth-dot good" />
            <div>
              <strong>Room 108 · Rated the stay 5/5</strong>
              <small>2 min ago</small>
            </div>
          </div>
          <div className="auth-ping">
            <span className="auth-dot bad" />
            <div>
              <strong>Room 305 · Air conditioning not cooling</strong>
              <small>6 min ago</small>
            </div>
          </div>
        </div>
      </section>

      <form className="card auth-form" onSubmit={submit}>
        <h2>{isLogin ? 'Log in to your hotel' : 'Register your hotel'}</h2>
        <p className="auth-sub">
          {isLogin ? 'Welcome back. See what your guests need right now.' : 'Set up in a couple of minutes.'}
        </p>

        {!isLogin && (
          <>
            <label>
              Your name
              <input value={f.name} onChange={set('name')} autoComplete="name" required />
            </label>
            <div className="auth-row">
              <label>
                Hotel name
                <input value={f.hotelName} onChange={set('hotelName')} required />
              </label>
              <label>
                City
                <input value={f.city} onChange={set('city')} autoComplete="address-level2" />
              </label>
            </div>
          </>
        )}

        <label>
          Email
          <input
            type="email"
            value={f.email}
            onChange={set('email')}
            autoComplete="email"
            placeholder="you@hotel.com"
            required
          />
        </label>

        <label>
          Password
          <span className="auth-pw">
            <input
              type={showPw ? 'text' : 'password'}
              minLength={8}
              value={f.password}
              onChange={set('password')}
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              required
            />
            <button
              type="button"
              className="auth-eye"
              onClick={() => setShowPw(!showPw)}
              aria-label={showPw ? 'Hide password' : 'Show password'}
            >
              {showPw ? 'Hide' : 'Show'}
            </button>
          </span>
        </label>

        {err && (
          <p className="error" role="alert">
            {err}
          </p>
        )}

        <button className="btn" disabled={loading}>
          {loading ? 'Please wait…' : isLogin ? 'Log in' : 'Create account'}
        </button>

        <button type="button" className="link" onClick={switchMode}>
          {isLogin ? 'New hotel? Register' : 'Already registered? Log in'}
        </button>
      </form>
    </main>
  );
}