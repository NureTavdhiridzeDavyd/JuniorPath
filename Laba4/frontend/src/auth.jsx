import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api.js';

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function refreshMe() {
      const access = localStorage.getItem('access');
      if (!access) { setLoading(false); return; }
      try {
        const data = await api.profile();
        if (mounted) {
          setUser(data.user);
          localStorage.setItem('user', JSON.stringify(data.user));
        }
      } catch (e) {
        // token expired or invalid — wipe
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
        localStorage.removeItem('user');
        if (mounted) setUser(null);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    refreshMe();
    return () => { mounted = false; };
  }, []);

  function setSession({ user, access, refresh }) {
    localStorage.setItem('access', access);
    localStorage.setItem('refresh', refresh);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
  }

  function logout() {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    localStorage.removeItem('user');
    setUser(null);
  }

  return (
    <AuthCtx.Provider value={{ user, setSession, logout, setUser, loading }}>
      {children}
    </AuthCtx.Provider>
  );
}

export function useAuth() {
  return useContext(AuthCtx);
}
