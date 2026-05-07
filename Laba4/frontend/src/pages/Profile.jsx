import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

function getSkillTone(value) {
  if (value >= 70) return 'good';
  if (value >= 30) return 'medium';
  return 'low';
}

export default function Profile() {
  const { setUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [specs, setSpecs] = useState([]);
  const [name, setName] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [newSkill, setNewSkill] = useState('');
  const [newProf, setNewProf] = useState(50);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);

  const avgProgress = useMemo(() => {
    if (!skills.length) return 0;
    return Math.round(skills.reduce((sum, skill) => sum + Number(skill.proficiency || 0), 0) / skills.length);
  }, [skills]);

  async function reload() {
    setErr('');
    setMsg('');
    setLoading(true);
    try {
      const data = await api.profile();
      setProfile(data.user);
      setSkills(data.skills || []);
      setName(data.user.name || '');
      setSpecialization(data.user.specialization || '');
    } catch (e) {
      setErr(e.message || 'Не вдалося завантажити профіль');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    reload();
    api.specializations().then((d) => setSpecs(d.specializations || [])).catch(() => {});
  }, []);

  async function saveProfile(e) {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      const data = await api.updateProfile({ name, specialization });
      setProfile(data.user);
      setUser(data.user);
      localStorage.setItem('user', JSON.stringify(data.user));
      setMsg('Профіль успішно збережено');
    } catch (e) {
      setErr(e.message || 'Не вдалося зберегти профіль');
    }
  }

  async function addSkill(e) {
    e.preventDefault();
    setErr('');
    setMsg('');
    if (!newSkill.trim()) return;
    try {
      await api.addSkill({ skill_name: newSkill.trim(), proficiency: newProf });
      setNewSkill('');
      setNewProf(50);
      const data = await api.mySkills();
      setSkills(data.skills || []);
      setMsg('Навичку додано до профілю');
    } catch (e) {
      setErr(e.message || 'Не вдалося додати навичку');
    }
  }

  async function updateProf(id, prof) {
    setSkills((prev) => prev.map((s) => s.id === id ? { ...s, proficiency: prof } : s));
    try {
      await api.updateSkill(id, { proficiency: prof });
    } catch (e) {
      setErr(e.message || 'Не вдалося оновити рівень навички');
    }
  }

  async function deleteSkill(id) {
    setErr('');
    try {
      await api.deleteSkill(id);
      setSkills((prev) => prev.filter((s) => s.id !== id));
      setMsg('Навичку видалено');
    } catch (e) {
      setErr(e.message || 'Не вдалося видалити навичку');
    }
  }

  if (loading) {
    return (
      <main className="page-shell">
        <div className="container">
          <div className="card state-card">Завантаження профілю…</div>
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="page-shell">
        <div className="container">
          <div className="card empty-state">
            <h1>Профіль не знайдено</h1>
            <p>Спробуй увійти в систему ще раз.</p>
            <Link className="btn btn-primary" to="/login">Перейти до входу</Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page-shell dashboard-page">
      <div className="container">
        <section className="dashboard-header">
          <div>
            <span className="eyebrow">Профіль користувача</span>
            <h1>Привіт, {profile.name || 'студенте'} 👋</h1>
            <p>Налаштуй спеціалізацію, додай навички та переходь до аналізу прогалин.</p>
          </div>
          <Link className="btn btn-primary" to="/skill-gap">Переглянути skill-gap</Link>
        </section>

        <section className="stats-grid">
          <article className="card stat-card">
            <span>Спеціалізація</span>
            <strong>{profile.specialization || 'Не обрано'}</strong>
          </article>
          <article className="card stat-card">
            <span>Кількість навичок</span>
            <strong>{skills.length}</strong>
          </article>
          <article className="card stat-card">
            <span>Середній рівень</span>
            <strong>{avgProgress}%</strong>
          </article>
        </section>

        {(err || msg) && (
          <div className={`alert ${err ? 'alert-error' : 'alert-success'}`}>{err || msg}</div>
        )}

        <div className="dashboard-grid">
          <section className="card">
            <div className="card-heading">
              <div>
                <span className="eyebrow">Основна інформація</span>
                <h2>Дані профілю</h2>
              </div>
            </div>
            <form className="form" onSubmit={saveProfile}>
              <label>Email
                <input value={profile.email} disabled />
              </label>
              <label>Імʼя
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Твоє імʼя" />
              </label>
              <label>Спеціалізація
                <select value={specialization} onChange={(e) => setSpecialization(e.target.value)}>
                  <option value="">— оберіть напрям —</option>
                  {specs.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
              <button className="btn btn-primary" type="submit">Зберегти зміни</button>
            </form>
          </section>

          <section className="card progress-summary">
            <span className="eyebrow">Поточна готовність</span>
            <h2>{avgProgress}%</h2>
            <p>Середній рівень навичок, які ти додав до профілю.</p>
            <div className="progress"><div style={{ width: `${avgProgress}%` }} /></div>
            <div className="badge-row">
              <span className={avgProgress >= 25 ? 'mini-badge earned' : 'mini-badge'}>25%</span>
              <span className={avgProgress >= 50 ? 'mini-badge earned' : 'mini-badge'}>50%</span>
              <span className={avgProgress >= 75 ? 'mini-badge earned' : 'mini-badge'}>75%</span>
              <span className={avgProgress >= 100 ? 'mini-badge earned' : 'mini-badge'}>100%</span>
            </div>
          </section>
        </div>

        <section className="card">
          <div className="card-heading split">
            <div>
              <span className="eyebrow">Навички</span>
              <h2>Мої навички</h2>
            </div>
            <span className="status-pill">{skills.length} додано</span>
          </div>

          {skills.length === 0 ? (
            <div className="empty-state compact">
              <h3>Навички ще не додані</h3>
              <p>Додай хоча б 3–5 навичок, щоб система могла побудувати зрозумілий skill-gap.</p>
            </div>
          ) : (
            <div className="skills-list">
              {skills.map((s) => (
                <div className="skill-row" key={s.id}>
                  <div className="skill-main">
                    <span className="skill-name">{s.skill_name}</span>
                    <span className={`skill-tone ${getSkillTone(s.proficiency)}`}>{s.proficiency}%</span>
                  </div>
                  <input
                    aria-label={`Рівень ${s.skill_name}`}
                    type="range"
                    min="0"
                    max="100"
                    value={s.proficiency}
                    onChange={(e) => updateProf(s.id, parseInt(e.target.value, 10))}
                  />
                  <button className="btn btn-danger small" onClick={() => deleteSkill(s.id)} type="button">Видалити</button>
                </div>
              ))}
            </div>
          )}

          <form className="add-skill-form" onSubmit={addSkill}>
            <label>Назва навички
              <input value={newSkill} onChange={(e) => setNewSkill(e.target.value)} placeholder="React, SQL, Docker..." />
            </label>
            <label>Рівень: {newProf}%
              <input type="range" min="0" max="100" value={newProf} onChange={(e) => setNewProf(parseInt(e.target.value, 10))} />
            </label>
            <button className="btn btn-primary" type="submit">Додати навичку</button>
          </form>
        </section>
      </div>
    </main>
  );
}
