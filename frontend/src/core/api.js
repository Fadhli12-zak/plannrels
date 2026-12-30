const TOKEN_KEY = 'plannera:jwt';
const API_BASE = import.meta.env.VITE_API_BASE || '';

export const getToken = () => localStorage.getItem(TOKEN_KEY) || '';
export const setToken = t =>
  t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY);

async function request(path, options = {}) {
  const token = getToken();
  const headers = { ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) setToken('');
    throw new Error(json.error || `Request gagal (${res.status})`);
  }
  return json;
}

export const api = {
  register: (email, password) =>
    request('/api/auth/register', { method: 'POST', body: JSON.stringify({ email, password }) }),
  login: (email, password) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  me: () => request('/api/auth/me'),
  getDocs: () => request('/api/docs'),
  saveDoc: (docId, data) =>
    request(`/api/docs/${encodeURIComponent(docId)}`, {
      method: 'PUT',
      body: JSON.stringify({ data })
    }),
  getPhotos: () => request('/api/photos'),
  uploadPhoto: blob => {
    const fd = new FormData();
    fd.append('file', blob, 'photo.jpg');
    return request('/api/photos', { method: 'POST', body: fd });
  },
  deletePhoto: id =>
    request(`/api/photos/${encodeURIComponent(id)}`, { method: 'DELETE' })
};
