import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

const roadmapExamples = [
  { title: 'Frontend Junior', skills: 'HTML, CSS, JavaScript, React', accent: 'blue' },
  { title: 'Backend Junior', skills: 'Node.js, Express, PostgreSQL, REST API', accent: 'violet' },
  { title: 'QA Engineer', skills: 'Test design, Postman, SQL, Playwright', accent: 'emerald' },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <main className="page-shell landing">
      <section className="hero container">
        <div className="hero-copy">
          <span className="eyebrow">MVP для карʼєрного планування в IT</span>
          <h1>Побудуй зрозумілий шлях до першої junior-позиції</h1>
          <p>
            JuniorPath аналізує твої навички, показує skill-gap, формує персональну
            дорожню карту навчання та допомагає готуватися до технічної співбесіди.
          </p>
          <div className="hero-actions">
            {user ? (
              <Link className="btn btn-primary" to="/profile">Відкрити профіль</Link>
            ) : (
              <>
                <Link className="btn btn-primary" to="/register">Зареєструватись</Link>
                <Link className="btn btn-soft" to="/login">Увійти</Link>
              </>
            )}
          </div>
          <div className="hero-stats" aria-label="Переваги платформи">
            <div><strong>6</strong><span>спеціалізацій</span></div>
            <div><strong>20</strong><span>кроків roadmap</span></div>
            <div><strong>100%</strong><span>трекінг прогресу</span></div>
          </div>
        </div>

        <div className="hero-panel card glass-card">
          <div className="panel-header">
            <span>Skill-gap аналіз</span>
            <span className="status-pill">Demo</span>
          </div>
          <div className="mini-progress">
            <span>Збіг з junior-вакансією</span>
            <strong>62%</strong>
          </div>
          <div className="progress"><div style={{ width: '62%' }} /></div>
          <div className="heatmap-preview">
            <span className="heat-good">React</span>
            <span className="heat-mid">SQL</span>
            <span className="heat-low">Docker</span>
            <span className="heat-good">Git</span>
            <span className="heat-mid">REST API</span>
            <span className="heat-low">Testing</span>
          </div>
        </div>
      </section>

      <section className="container section-grid">
        <article className="card feature-card">
          <span className="feature-icon">01</span>
          <h2>Заповни профіль</h2>
          <p>Обери спеціалізацію та додай навички з рівнем володіння у відсотках.</p>
        </article>
        <article className="card feature-card">
          <span className="feature-icon">02</span>
          <h2>Отримай skill-gap</h2>
          <p>Побач теплову карту: що вже готово, що частково вивчено, а що треба підтягнути.</p>
        </article>
        <article className="card feature-card">
          <span className="feature-icon">03</span>
          <h2>Рухайся по roadmap</h2>
          <p>Виконуй кроки, відкривай ресурси, відмічай прогрес і готуйся до співбесіди.</p>
        </article>
      </section>

      <section className="container">
        <div className="section-heading">
          <span className="eyebrow">Приклади дорожніх карт</span>
          <h2>Платформа підлаштовується під обрану спеціалізацію</h2>
        </div>
        <div className="roadmap-cards">
          {roadmapExamples.map((item) => (
            <article className={`card roadmap-demo ${item.accent}`} key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.skills}</p>
              <div className="demo-lines">
                <span /><span /><span />
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
