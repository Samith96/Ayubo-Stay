import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';

export default function Login() {
  const nav = useNavigate();
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', email: '', password: '', hotelName: '', city: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      const { token } = mode === 'login' ? await api.login(f) : await api.register(f);
      localStorage.setItem('token', token);
      nav('/dashboard');
    } catch (e2) { setErr(e2.message); }
  };

  return (
    <main className="auth">
      <section className="auth-pitch">
        <h1>Fix it before they review it.</h1>
        <p>Guests scan a QR code in their room, ask for what they need, and tell you how the stay is going. You respond while they are still in the building.</p>
      </section>
      <form className="card auth-form" onSubmit={submit}>
        <h2>{mode === 'login' ? 'Log in to your hotel' : 'Register your hotel'}</h2>
        {mode === 'register' && (<>
          <label>Your name<input value={f.name} onChange={set('name')} required /></label>
          <label>Hotel name<input value={f.hotelName} onChange={set('hotelName')} required /></label>
          <label>City<input value={f.city} onChange={set('city')} /></label>
        </>)}
        <label>Email<input type="email" value={f.email} onChange={set('email')} required /></label>
        <label>Password<input type="password" minLength={8} value={f.password} onChange={set('password')} required /></label>
        {err && <p className="error" role="alert">{err}</p>}
        <button className="btn">{mode === 'login' ? 'Log in' : 'Create account'}</button>
        <button type="button" className="link" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? 'New hotel? Register' : 'Already registered? Log in'}
        </button>
      </form>
    </main>
  );
}
