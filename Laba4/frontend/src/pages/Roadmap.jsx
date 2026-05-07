import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

const priorityLabels = {
  high: 'Високий',
  medium: 'Середній',
  low: 'Низький',
};

function buildBadges(percent) {
  return [
    { label: 'Перший крок', value: percent > 0 },
    { label: '25%', value: percent >= 25 },
    { label: '50%', value: percent >= 50 },
    { label: '75%', value: percent >= 75 },
    { label: '100%', value: percent >= 100 },
  ];
}

export default function Roadmap() {
  const [roadmap, setRoadmap] = useState(null);
  const [steps, setSteps] = useState([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const completed = useMemo(() => steps.filter((step) => step.is_completed).length, [steps]);
  const percent = roadmap?.completion_percent || 0;
  const badges = buildBadges(percent);

  async function load() {
    setErr('');
    setLoading(true);
    try {
      const d = await api.roadmap();
      setRoadmap(d.roadmap);
      setSteps(d.steps || []);
    } catch (e) {
      setErr(e.message || 'Не вдалося завантажити roadmap');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function generate() {
    setErr('');
    setBusy(true);
    try {
      const d = await api.generateRoadmap();
      setRoadmap(d.roadmap);
      setSteps(d.steps || []);
    } catch (e) {
      setErr(e.message || 'Не вдалося згенерувати roadmap');
    } finally {
      setBusy(false);
    }
  }

  async function toggle(step) {
    setErr('');
    try {
      const d = await api.toggleStep(step.id, !step.is_completed);
      setSteps((prev) => prev.map((s) => s.id === step.id ? { ...s, is_completed: d.step.is_completed } : s));
      setRoadmap((r) => r ? { ...r, completion_percent: d.completion_percent } : r);
    } catch (e) {
      setErr(e.message || 'Не вдалося оновити крок');
    }
  }

  if (loading) {
    return (
      <main className="page-shell">
        <div className="container"><div className="card state-card">Завантаження дорожньої карти…</div></div>
      </main>
    );
  }

  return (
    <main className="page-shell dashboard-page">
      <div className="container">
        <section className="dashboard-header">
          <div>
            <span className="eyebrow">Дорожня карта</span>
            <h1>Персональний план навчання</h1>
            <p>Кроки відсортовані за пріоритетом та допомагають поступово закрити skill-gap.</p>
          </div>
          <button className="btn btn-primary" disabled={busy} onClick={generate} type="button">
            {busy ? 'Генерація…' : roadmap ? 'Перегенерувати' : 'Згенерувати roadmap'}
          </button>
        </section>

        {err && <div className="alert alert-error">{err}</div>}

        {!roadmap ? (
          <section className="card empty-state">
            <span className="eyebrow">Roadmap ще не створений</span>
            <h2>Спочатку сформуй персональну дорожню карту</h2>
            <p>
              Для якісної генерації обери спеціалізацію в профілі та додай свої навички.
              Після цього система створить список навчальних кроків з ресурсами.
            </p>
            <div className="empty-actions">
              <button className="btn btn-primary" disabled={busy} onClick={generate} type="button">
                {busy ? 'Генерація…' : 'Згенерувати roadmap'}
              </button>
              <Link className="btn btn-soft" to="/profile">Перевірити профіль</Link>
            </div>
          </section>
        ) : (
          <>
            <section className="stats-grid roadmap-stats">
              <article className="card stat-card">
                <span>Спеціалізація</span>
                <strong>{roadmap.specialization}</strong>
              </article>
              <article className="card stat-card">
                <span>Виконано</span>
                <strong>{completed}/{steps.length}</strong>
              </article>
              <article className="card stat-card">
                <span>Прогрес</span>
                <strong>{percent}%</strong>
              </article>
            </section>

            <section className="card progress-overview">
              <div className="card-heading split">
                <div>
                  <span className="eyebrow">Трекер прогресу</span>
                  <h2>{percent}% виконано</h2>
                </div>
                <span className="status-pill">{new Date(roadmap.generated_at).toLocaleDateString('uk-UA')}</span>
              </div>
              <div className="progress large"><div style={{ width: `${percent}%` }} /></div>
              <div className="badge-row achievement-row">
                {badges.map((badge) => (
                  <span className={badge.value ? 'mini-badge earned' : 'mini-badge'} key={badge.label}>
                    {badge.label}
                  </span>
                ))}
              </div>
            </section>

            <section className="card">
              <div className="card-heading split">
                <div>
                  <span className="eyebrow">Timeline</span>
                  <h2>Кроки навчання</h2>
                </div>
                <span className="status-pill">{steps.length} кроків</span>
              </div>

              <ol className="timeline">
                {steps.map((step, index) => (
                  <li key={step.id} className={step.is_completed ? 'done' : ''}>
                    <div className="timeline-marker">{index + 1}</div>
                    <div className="timeline-content">
                      <div className="timeline-title-row">
                        <label className="check-label">
                          <input type="checkbox" checked={!!step.is_completed} onChange={() => toggle(step)} />
                          <span>{step.title}</span>
                        </label>
                        <span className={`badge ${step.priority}`}>{priorityLabels[step.priority] || step.priority}</span>
                      </div>
                      {step.description && <p>{step.description}</p>}
                      {Array.isArray(step.resources) && step.resources.length > 0 && (
                        <div className="resources">
                          {step.resources.map((resource, resourceIndex) => (
                            <a key={`${resource.title}-${resourceIndex}`} href={resource.url} target="_blank" rel="noreferrer">
                              {resource.title} <small>{resource.type}</small>
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
