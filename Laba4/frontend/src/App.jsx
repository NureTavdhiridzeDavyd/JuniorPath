import { Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Profile from './pages/Profile.jsx';
import SkillGap from './pages/SkillGap.jsx';
import Roadmap from './pages/Roadmap.jsx';
import Interview from './pages/Interview.jsx';

function Protected({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <main className="page-shell">
        <div className="container">
          <div className="card state-card">Завантаження профілю…</div>
        </div>
      </main>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function Nav() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="topbar">
      <NavLink className="brand" to="/" end>
        <span className="brand-mark">JP</span>
        <span>Junior<strong>Path</strong></span>
      </NavLink>

      <nav className="nav-links" aria-label="Головна навігація">
        <NavLink to="/" end>Головна</NavLink>
        {user && <NavLink to="/profile">Профіль</NavLink>}
        {user && <NavLink to="/skill-gap">Skill-gap</NavLink>}
        {user && <NavLink to="/roadmap">Roadmap</NavLink>}
        {user && <NavLink to="/interview">Interview</NavLink>}
        {!user && <NavLink to="/login">Увійти</NavLink>}
        {!user && <NavLink to="/register" className="nav-cta">Реєстрація</NavLink>}
      </nav>

      {user && (
        <button className="btn btn-ghost" onClick={handleLogout} type="button">
          Вийти
        </button>
      )}
    </header>
  );
}

export default function App() {
  return (
    <div className="app">
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile" element={<Protected><Profile /></Protected>} />
        <Route path="/skill-gap" element={<Protected><SkillGap /></Protected>} />
        <Route path="/roadmap" element={<Protected><Roadmap /></Protected>} />
        <Route path="/interview" element={<Protected><Interview /></Protected>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
