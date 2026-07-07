// Minimal API client for the frontend to call backend endpoints
(function () {
  if (window.apiService) return;

  const isLocalStatic = /^(http|https):\/\/((localhost|127\.0\.0\.1):5500)/i.test(location.origin);
  const apiOrigin = isLocalStatic ? 'http://localhost:3000' : '';
  const API_BASE = `${apiOrigin}/api`;

  async function request(path, options) {
    const url = `${API_BASE}${path.startsWith('/') ? path : '/' + path}`;
    const res = await fetch(url, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json', ...(authHeader()) },
      ...(options || {})
    });
    if (!res.ok) {
      let msg = `${res.status} ${res.statusText}`;
      try { const j = await res.json(); msg = j.message || j.error || msg; } catch (_) {}
      throw new Error(msg);
    }
    const ct = res.headers.get('content-type') || '';
    return ct.includes('application/json') ? res.json() : res.text();
  }

  function authHeader() {
    const token = localStorage.getItem('authToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  async function login(email, password) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (!res.ok) throw new Error('Login failed');
    const data = await res.json();
    if (data && data.token) localStorage.setItem('authToken', data.token);
    if (data && data.user) localStorage.setItem('currentUser', JSON.stringify(data.user));
    return data;
  }

  window.apiService = { request, login };
})();


