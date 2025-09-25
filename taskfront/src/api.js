// src/api.js
const TOKEN_KEY = 'token';

const getBase = () => {
  return (process.env.REACT_APP_API_URL && process.env.REACT_APP_API_URL.replace(/\/$/, '')) || '';
};


export async function api(path, { method = 'GET', body = null, headers = {} } = {}) {
  const base = getBase();
  const url = base + path;
  const token = localStorage.getItem(TOKEN_KEY);

  const h = { ...headers };
  if (body && !(body instanceof FormData)) {
    h['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }
  if (token) h['Authorization'] = `Bearer ${token}`;

  try {
    const res = await fetch(url, { method, headers: h, body });
    const text = await res.text();
    let parsed = null;
    try { parsed = text ? JSON.parse(text) : null; } catch (e) { parsed = text; }
    return { ok: res.ok, status: res.status, body: parsed };
  } catch (err) {
    console.error('API fetch failed for', url, err);
    // rethrow so callers' try/catch kicks in (or you can return a structured error)
    throw err;
  }
}

export function setToken(token) { localStorage.setItem(TOKEN_KEY, token); }
export function clearToken() { localStorage.removeItem(TOKEN_KEY); }
export function getToken() { return localStorage.getItem(TOKEN_KEY); }
