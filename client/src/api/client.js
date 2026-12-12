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

const NETWORK_MESSAGE = 'Cannot reach the server. Is the backend running?';

// Builds a friendly error from a failed response
async function errorFrom(res, token) {
  const data = await res.json().catch(() => ({}));
  // An expired or invalid token: tell the app to log the user out
  if (res.status === 401 && token) window.dispatchEvent(new Event('openbox:unauthorized'));
  // 500+ with no message from our API usually means the backend is stopped (the dev proxy answers instead)
  const fallback = res.status >= 500
    ? 'The server is not responding. Check that the backend is running (npm run dev in openbox/server).'
    : `Something went wrong (error ${res.status})`;
  return new ApiError(data.message || fallback, res.status);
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
    throw new ApiError(NETWORK_MESSAGE, 0);
  }

  if (!res.ok) throw await errorFrom(res, token);
  return res.json().catch(() => ({}));
}

// Fetches the raw bytes of a file with the login token (a plain <img> or link cannot send the token)
async function fetchBlob(path) {
  const token = getToken();
  let res;
  try {
    res = await fetch(BASE + path, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  } catch {
    throw new ApiError(NETWORK_MESSAGE, 0);
  }
  if (!res.ok) throw await errorFrom(res, token);
  return res.blob();
}

// Downloads a file: fetch it with the token, then save the result under the right name
async function download(path, fileName) {
  const url = URL.createObjectURL(await fetchBlob(path));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  delete: (path) => request(path, { method: 'DELETE' }),
  fetchBlob,
  download,
};
