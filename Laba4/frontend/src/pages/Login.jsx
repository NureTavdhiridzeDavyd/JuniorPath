import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

export default function Login() {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const data = await api.login({ email, password });
      setSession(data);
      navigate('/profile');
    } catch (e) {
      setErr(e.message || 'Не вдалося увійти');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page-shell auth-page">
      <section className="auth-card card">
        <span className="eyebrow">Повернення до навчального плану</span>
        <h1>Увійти в JuniorPath</h1>
        <p className="muted">Продовжуй роботу зі своїми навичками, roadmap і підготовкою до співбесіди.</p>

        <form className="form" onSubmit={onSubmit}>
          <label>Email
            <input
              type="email"
              required
              placeholder="student@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label>Пароль
            <input
              type="password"
              required
              placeholder="Введи пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {err && <div className="alert alert-error">{err}</div>}
          <button className="btn btn-primary full" disabled={busy} type="submit">
            {busy ? 'Виконується вхід…' : 'Увійти'}
          </button>
        </form>

        <p className="auth-switch">
          Немає акаунта? <Link to="/register">Створити профіль</Link>
        </p>
      </section>
    </main>
  );
}
