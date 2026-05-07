import { useMemo, useState } from 'react';
import { useAuth } from '../auth.jsx';

const questionBank = {
  Frontend: [
    'Поясни різницю між props і state у React.',
    'Що таке virtual DOM і навіщо він потрібен?',
    'Як працює useEffect і коли його варто використовувати?',
  ],
  Backend: [
    'Що таке REST API і які принципи він має?',
    'Навіщо використовувати JWT у вебзастосунках?',
    'Як параметризовані SQL-запити захищають від SQL-інʼєкцій?',
  ],
  Fullstack: [
    'Як frontend взаємодіє з backend через REST API?',
    'Що відбувається після натискання кнопки Login у повному стеку?',
    'Як організувати авторизацію у React + Express застосунку?',
  ],
  QA: [
    'Чим відрізняється smoke testing від regression testing?',
    'Що має містити якісний bug report?',
    'Як протестувати API endpoint у Postman?',
  ],
  DevOps: [
    'Для чого потрібен Docker у процесі розгортання?',
    'Що таке CI/CD pipeline?',
    'Яку роль виконує reverse proxy?',
  ],
  'Data Science': [
    'Чим відрізняється supervised і unsupervised learning?',
    'Навіщо ділити дані на train і test набори?',
    'Що таке overfitting і як його зменшити?',
  ],
};

function buildFeedback(answer) {
  const length = answer.trim().length;
  if (length < 40) {
    return {
      score: 2,
      text: 'Відповідь занадто коротка. Додай визначення, приклад і поясни, де це використовується на практиці.',
    };
  }
  if (length < 120) {
    return {
      score: 4,
      text: 'Хороший старт. Щоб відповідь звучала сильніше, додай конкретний приклад з проєкту або типову ситуацію на роботі.',
    };
  }
  return {
    score: 5,
    text: 'Сильна відповідь: є достатньо деталей. На реальній співбесіді варто говорити так само структуровано: визначення → приклад → висновок.',
  };
}

export default function Interview() {
  const { user } = useAuth();
  const specialization = user?.specialization || 'Fullstack';
  const questions = questionBank[specialization] || questionBank.Fullstack;
  const [current, setCurrent] = useState(0);
  const [answer, setAnswer] = useState('');
  const [history, setHistory] = useState([]);

  const question = questions[current % questions.length];
  const avgScore = useMemo(() => {
    if (!history.length) return 0;
    return (history.reduce((sum, item) => sum + item.feedback.score, 0) / history.length).toFixed(1);
  }, [history]);

  function submitAnswer(e) {
    e.preventDefault();
    if (!answer.trim()) return;
    const feedback = buildFeedback(answer);
    setHistory((prev) => [{ question, answer, feedback }, ...prev]);
    setAnswer('');
    setCurrent((prev) => prev + 1);
  }

  function resetSession() {
    setHistory([]);
    setAnswer('');
    setCurrent(0);
  }

  return (
    <main className="page-shell dashboard-page">
      <div className="container">
        <section className="dashboard-header">
          <div>
            <span className="eyebrow">AI-симулятор інтервʼю</span>
            <h1>Тренування технічної співбесіди</h1>
            <p>У MVP використовується mock-фідбек, але структура сторінки готова для підключення OpenAI API.</p>
          </div>
          <button className="btn btn-soft" onClick={resetSession} type="button">Нова сесія</button>
        </section>

        <section className="stats-grid">
          <article className="card stat-card">
            <span>Спеціалізація</span>
            <strong>{specialization}</strong>
          </article>
          <article className="card stat-card">
            <span>Відповідей</span>
            <strong>{history.length}</strong>
          </article>
          <article className="card stat-card">
            <span>Середня оцінка</span>
            <strong>{avgScore || '—'}</strong>
          </article>
        </section>

        <section className="interview-grid">
          <article className="card chat-card">
            <div className="chat-message bot">
              <span className="avatar">AI</span>
              <div>
                <strong>Питання #{(current % questions.length) + 1}</strong>
                <p>{question}</p>
              </div>
            </div>

            <form className="answer-form" onSubmit={submitAnswer}>
              <label>Твоя відповідь
                <textarea
                  rows="7"
                  placeholder="Напиши відповідь так, ніби ти відповідаєш на реальній співбесіді..."
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                />
              </label>
              <button className="btn btn-primary" type="submit">Надіслати відповідь</button>
            </form>
          </article>

          <aside className="card feedback-card">
            <span className="eyebrow">Фідбек</span>
            <h2>Останні відповіді</h2>
            {history.length === 0 ? (
              <div className="empty-state compact">
                <p>Після першої відповіді тут зʼявиться оцінка та рекомендація.</p>
              </div>
            ) : (
              <div className="feedback-list">
                {history.map((item, index) => (
                  <article className="feedback-item" key={`${item.question}-${index}`}>
                    <span className="score-badge">{item.feedback.score}/5</span>
                    <h3>{item.question}</h3>
                    <p>{item.feedback.text}</p>
                  </article>
                ))}
              </div>
            )}
          </aside>
        </section>
      </div>
    </main>
  );
}
