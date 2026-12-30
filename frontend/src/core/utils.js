import { MOODS } from './constants.js';

export const $ = id => document.getElementById(id);

export const esc = s =>
  String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

export const iso = d =>
  d.getFullYear() + '-' +
  String(d.getMonth() + 1).padStart(2, '0') + '-' +
  String(d.getDate()).padStart(2, '0');

export const asDate = k => new Date(k + 'T00:00');

export const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

export const fmt = (d, o) => d.toLocaleDateString('en-GB', o);

export const newId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

export const rp = n => 'Rp ' + n.toLocaleString('id-ID');

export const digits = t =>
  Math.min(+String(t).replace(/\D/g, '').slice(0, 13) || 0, 1e13);

export const clock = t =>
  Math.floor(t / 60) + ':' + String(Math.round(t % 60)).padStart(2, '0');

export const pace = w =>
  w.km && w.secs ? clock(Math.round(w.secs / w.km)) + '/km' : '';

export const parseTime = t => {
  const a = String(t).trim().split(':').map(Number);
  if (!t.trim() || a.some(n => !(n >= 0))) return 0;
  return a.length === 1 ? a[0] * 60 : a.reduce((x, n) => x * 60 + n, 0);
};

export const parseKm = t => {
  const n = parseFloat(String(t).replace(',', '.'));
  return n > 0 && n < 200 ? Math.round(n * 100) / 100 : 0;
};

export const tint = p => ({
  theme1: p.theme1 || '#8fc0ff',
  theme2: p.theme2 || '#b9d4ff'
});

export function applyThemeColors(p) {
  const c = tint(p);
  document.documentElement.style.setProperty('--c1', c.theme1);
  document.documentElement.style.setProperty('--c2', c.theme2);
}

export function clean(v, k) {
  if (['id', 'date', 'at', 'asset', 'avatar', 'plan'].includes(k)) {
    return typeof v === 'string' && /^[\w.:-]*$/.test(v) ? v : '';
  }
  if (['qty', 'done', 'amt', 'page', 'total', 'rating', 'ep', 'eps', 'target', 'cur', 'mins', 'km', 'posts', 'views', 'topviews', 'secs', 'water', 'goal', 'saved', 'bank', 'n', 'x', 'y'].includes(k) &&
      typeof v === 'string' && /[<>"']/.test(v)) {
    return 0;
  }
  if (Array.isArray(v)) return v.map(x => clean(x));
  if (v && typeof v === 'object') {
    return Object.fromEntries(
      Object.entries(v)
        .filter(([a]) => /^[\w.:-]+$/.test(a))
        .map(([a, b]) => [a, clean(b, k === 'logs' ? 'n' : a)])
    );
  }
  return v;
}

export async function shrinkImage(file) {
  const img = await createImageBitmap(file);
  const k = Math.min(1, 1200 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * k);
  c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok, no) =>
    c.toBlob(b => (b ? ok(b) : no()), 'image/jpeg', 0.85)
  );
}

export function confetti() {
  for (let i = 0; i < 70; i++) {
    const c = document.createElement('i');
    c.className = 'conf';
    c.style.cssText = `left:${Math.random() * 100}vw;background:${MOODS[i % 5][1]};animation-delay:${Math.random() * 0.6}s`;
    document.body.append(c);
    setTimeout(() => c.remove(), 3000);
  }
}

export function downloadJson(filename, data) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
