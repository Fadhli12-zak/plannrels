const TOKEN_KEY = 'plannera:jwt';
const PREVIEW_KEY = 'plannera:preview';
const PREVIEW_DOCS_KEY = 'plannera:preview:docs';
const API_BASE = import.meta.env.VITE_API_BASE || '';

export const getToken = () => localStorage.getItem(TOKEN_KEY) || '';
export const setToken = t =>
  t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY);

export const isPreviewMode = () => localStorage.getItem(PREVIEW_KEY) === '1';
export const setPreviewMode = on =>
  on ? localStorage.setItem(PREVIEW_KEY, '1') : localStorage.removeItem(PREVIEW_KEY);

function readPreviewDocs() {
  const raw = localStorage.getItem(PREVIEW_DOCS_KEY);
  if (raw) return JSON.parse(raw);
  const seed = {
    profile: {
      name: 'Arel',
      word: 'Growth',
      goals: ['Run 10 km', 'Read 12 books', 'Build savings jar'],
      habits: ['Workout', 'Drink water', 'Sleep 7–8 hours', 'Reading', 'Study a skill or language', 'Meditate', 'Planning'],
      theme1: '#8fc0ff',
      theme2: '#b9d4ff'
    }
  };
  localStorage.setItem(PREVIEW_DOCS_KEY, JSON.stringify(seed));
  return seed;
}

function writePreviewDoc(docId, data) {
  const all = readPreviewDocs();
  all[docId] = data;
  localStorage.setItem(PREVIEW_DOCS_KEY, JSON.stringify(all));
}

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

const blobToDataUrl = blob =>
  new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.onerror = () => no(r.error);
    r.readAsDataURL(blob);
  });

const previewPhotos = {};

export const api = {
  register: (email, password) =>
    request('/api/auth/register', { method: 'POST', body: JSON.stringify({ email, password }) }),
  login: (email, password) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  me: () =>
    isPreviewMode()
      ? Promise.resolve({ user: { id: 'preview', email: 'preview@local' } })
      : request('/api/auth/me'),
  getDocs: () =>
    isPreviewMode()
      ? Promise.resolve({ docs: readPreviewDocs() })
      : request('/api/docs'),
  saveDoc: (docId, data) => {
    if (isPreviewMode()) {
      writePreviewDoc(docId, data);
      return Promise.resolve({ ok: true });
    }
    return request(`/api/docs/${encodeURIComponent(docId)}`, {
      method: 'PUT',
      body: JSON.stringify({ data })
    });
  },
  getPhotos: () =>
    isPreviewMode()
      ? Promise.resolve({ urls: { ...previewPhotos } })
      : request('/api/photos'),
  uploadPhoto: async blob => {
    if (isPreviewMode()) {
      const id = 'p' + Date.now().toString(36);
      const url = await blobToDataUrl(blob);
      previewPhotos[id] = url;
      return { id, url };
    }
    const fd = new FormData();
    fd.append('file', blob, 'photo.jpg');
    return request('/api/photos', { method: 'POST', body: fd });
  },
  deletePhoto: id => {
    if (isPreviewMode()) {
      delete previewPhotos[id];
      return Promise.resolve({ ok: true });
    }
    return request(`/api/photos/${encodeURIComponent(id)}`, { method: 'DELETE' });
  }
};
