// One place that talks to the backend. Every page uses this instead of calling fetch directly.
const BASE = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'openbox_token';

// The token lives in localStorage so you stay logged in after refreshing the page
export const getToken = () => {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
};
export const setToken = (token) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch { /* storage not available: the user simply has to log in again next time */ }
};

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, { method = 'GET', body } = {}) {
  const token = getToken();
  const isForm = body instanceof FormData; // file uploads use FormData

  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: {
        ...(body !== undefined && !isForm ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Cannot reach the server. Is the backend running?', 0);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // An expired or invalid token: tell the app to log the user out
    if (res.status === 401 && token) window.dispatchEvent(new Event('openbox:unauthorized'));
    throw new ApiError(data.message || 'Something went wrong', res.status);
  }
  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  delete: (path) => request(path, { method: 'DELETE' }),
};
