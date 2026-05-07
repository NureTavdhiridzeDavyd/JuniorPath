const BASE = '/api';

function getToken() {
  return localStorage.getItem('access');
}

function getRefreshToken() {
  return localStorage.getItem('refresh');
}

function clearSession() {
  localStorage.removeItem('access');
  localStorage.removeItem('refresh');
  localStorage.removeItem('user');
}

async function rawRequest(path, opts = {}, token = getToken()) {
  const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...opts, headers });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }

  if (!res.ok) {
    const msg = (data && data.error) || `HTTP ${res.status}`;
    const error = new Error(msg);
    error.status = res.status;
    throw error;
  }

  return data;
}

async function refreshAccessToken() {
  const refresh = getRefreshToken();
  if (!refresh) throw new Error('Refresh token missing');
  const data = await rawRequest('/auth/refresh', { method: 'POST', body: JSON.stringify({ refresh }) }, null);
  if (data.access) localStorage.setItem('access', data.access);
  if (data.refresh) localStorage.setItem('refresh', data.refresh);
  return data.access;
}

async function request(path, opts = {}) {
  try {
    return await rawRequest(path, opts);
  } catch (error) {
    if (error.status === 401 && path !== '/auth/login' && path !== '/auth/register' && path !== '/auth/refresh') {
      try {
        const newAccess = await refreshAccessToken();
        return await rawRequest(path, opts, newAccess);
      } catch (refreshError) {
        clearSession();
        throw error;
      }
    }
    throw error;
  }
}

export const api = {
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  refresh: (refresh) => request('/auth/refresh', { method: 'POST', body: JSON.stringify({ refresh }) }),

  profile: () => request('/profile'),
  updateProfile: (body) => request('/profile', { method: 'PUT', body: JSON.stringify(body) }),

  mySkills: () => request('/skills/me'),
  skillsCatalog: () => request('/skills/catalog'),
  addSkill: (body) => request('/skills', { method: 'POST', body: JSON.stringify(body) }),
  updateSkill: (id, body) => request(`/skills/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteSkill: (id) => request(`/skills/${id}`, { method: 'DELETE' }),

  skillGap: () => request('/roadmap/skill-gap'),
  generateRoadmap: () => request('/roadmap/generate', { method: 'POST' }),
  roadmap: () => request('/roadmap'),
  toggleStep: (id, is_completed) =>
    request(`/roadmap/steps/${id}`, { method: 'PATCH', body: JSON.stringify({ is_completed }) }),
  specializations: () => request('/roadmap/specializations'),
};
