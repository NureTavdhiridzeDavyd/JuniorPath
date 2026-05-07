import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

export default function Register() {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [specs, setSpecs] = useState([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.specializations().then((d) => setSpecs(d.specializations || [])).catch(() => {});
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const data = await api.register({ email, password, name, specialization });
      setSession(data);
      navigate('/profile');
    } catch (e) {
      setErr(e.message || 'Не вдалося створити акаунт');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page-shell auth-page">
      <section className="auth-card card wide-auth">
        <span className="eyebrow">Старт карʼєрного маршруту</span>
        <h1>Створити профіль</h1>
        <p className="muted">Після реєстрації ти зможеш додати навички, побачити skill-gap і згенерувати roadmap.</p>

        <form className="form two-column-form" onSubmit={onSubmit}>
          <label>Імʼя
            <input required placeholder="Наприклад, Давид" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>Email
            <input type="email" required placeholder="student@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label>Пароль
            <input type="password" required minLength={6} placeholder="Мінімум 6 символів" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          <label>Спеціалізація
            <select value={specialization} onChange={(e) => setSpecialization(e.target.value)}>
              <option value="">— оберіть напрям —</option>
              {specs.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          {err && <div className="alert alert-error form-span">{err}</div>}
          <button className="btn btn-primary form-span" disabled={busy} type="submit">
            {busy ? 'Створюємо профіль…' : 'Створити акаунт'}
          </button>
        </form>

        <p className="auth-switch">
          Вже маєш акаунт? <Link to="/login">Увійти</Link>
        </p>
      </section>
    </main>
  );
}
