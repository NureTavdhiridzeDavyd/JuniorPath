import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

const statusText = {
  have: 'Готово',
  partial: 'Підтягнути',
  missing: 'Прогалина',
};

export default function SkillGap() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);

  const summary = useMemo(() => {
    const gap = data?.gap || [];
    return {
      have: gap.filter((g) => g.status === 'have').length,
      partial: gap.filter((g) => g.status === 'partial').length,
      missing: gap.filter((g) => g.status === 'missing').length,
      total: gap.length,
    };
  }, [data]);

  async function load() {
    setErr('');
    setLoading(true);
    try {
      const d = await api.skillGap();
      setData(d);
    } catch (e) {
      setErr(e.message || 'Не вдалося виконати skill-gap аналіз');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  if (loading) {
    return (
      <main className="page-shell">
        <div className="container"><div className="card state-card">Будуємо skill-gap аналіз…</div></div>
      </main>
    );
  }

  if (err) {
    return (
      <main className="page-shell">
        <div className="container">
          <div className="card empty-state">
            <span className="eyebrow">Skill-gap аналіз</span>
            <h1>Потрібно завершити профіль</h1>
            <p>{err}</p>
            <p className="muted">Переконайся, що в профілі вибрана спеціалізація та додані навички.</p>
            <Link className="btn btn-primary" to="/profile">Перейти в профіль</Link>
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
            <span className="eyebrow">Skill-gap аналіз</span>
            <h1>{data.specialization}</h1>
            <p>Порівняння твоїх поточних навичок з типовим набором вимог для junior-спеціаліста.</p>
          </div>
          <Link className="btn btn-primary" to="/roadmap">Згенерувати roadmap</Link>
        </section>

        <section className="card score-card">
          <div className="score-circle" style={{ '--score': `${data.matchPercent}%` }}>
            <span>{data.matchPercent}%</span>
          </div>
          <div>
            <span className="eyebrow">Збіг з вакансією</span>
            <h2>Твій поточний рівень готовності</h2>
            <p>Чим більше зелених навичок, тим ближче профіль до вимог junior-вакансій.</p>
            <div className="legend">
              <span><i className="dot good" /> Є навичка: {summary.have}</span>
              <span><i className="dot medium" /> Частково: {summary.partial}</span>
              <span><i className="dot low" /> Прогалини: {summary.missing}</span>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-heading split">
            <div>
              <span className="eyebrow">Теплова карта</span>
              <h2>Карта навичок</h2>
            </div>
            <span className="status-pill">{summary.total} навичок</span>
          </div>
          <div className="gap-grid">
            {data.gap.map((g) => (
              <article key={g.skill} className={`gap-cell ${g.status}`}>
                <span className="gap-status">{statusText[g.status]}</span>
                <h3>{g.skill}</h3>
                <strong>{g.proficiency}%</strong>
              </article>
            ))}
          </div>
          <p className="hint">
            Зелений — рівень 70% і вище, жовтий — 30–69%, червоний — менше 30% або навичка ще не додана.
          </p>
        </section>
      </div>
    </main>
  );
}
