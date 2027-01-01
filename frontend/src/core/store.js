import { api } from './api.js';
import { MYHABITS, MYPLAN, RESETDEF } from './constants.js';
import { $, addDays, asDate, downloadJson, iso, newId, shrinkImage } from './utils.js';

export const docs = {};
const pending = {};
const busy = {};
const timer = {};

export const photoUrls = {};
export const blobUrl = id => photoUrls[id] || '';

export const state = {
  tab: 0,
  shown: -1,
  step: 0,
  draft: {},
  sel: iso(new Date()),
  cm: iso(new Date()).slice(0, 7),
  ym: iso(new Date()).slice(0, 7),
  moneyView: 'overview',
  txMode: 'all',
  txFrom: iso(new Date()).slice(0, 7) + '-01',
  txTo: iso(new Date()),
  txTypeFilter: 'all',
  txPage: 0,
  editingTxId: null,
  yr: Math.max(2026, new Date().getFullYear()),
  ysel: null,
  rm: new Date().getFullYear() === 2027 ? new Date().getMonth() : 0,
  armed: null,
  wpick: { type: 'Walk', mins: 30 },
  filter: { books: 'All', movies: 'All' },
  pendingImport: null,
  backupMsg: '',
  uploading: false,
  upmsg: '',
  lastT: 0,
  drag: null
};

let onRender = () => {};
export const setRenderer = fn => { onRender = fn; };
export const triggerRender = () => onRender();

export const note = t => {
  const el = $('note');
  if (el) el.textContent = t;
};

export const get = id => docs[id] || {};
export const items = k => [...(get(k).items || [])];
export const editItem = (k, id, patch) => items(k).map(x => (x.id === id ? { ...x, ...patch } : x));
export const todos = () => items('todos');
export const habits = p => (p.habits || []).map((h, i) => [h, i]).filter(([h]) => h);
export const todayKey = () => 'd-' + iso(new Date());
export const rkey = () => 'reset-2027-' + String(state.rm + 1).padStart(2, '0');
export const resetList = () => get('resetlist').items || RESETDEF;
export const pins = () => [...(get('vision').items || [])];
export const kolOpen = x => (x.done || 0) < (x.qty || 0) || !x.qty;

export async function flush(id) {
  if (busy[id] || !pending[id]) return;
  busy[id] = true;
  const v = pending[id];
  delete pending[id];
  try {
    await api.saveDoc(id, v);
    note('');
  } catch {
    note('Your last change was not saved. Try changing it again.');
  }
  busy[id] = false;
  flush(id);
}

export function put(id, patch, quiet = false) {
  docs[id] = { ...get(id), ...patch };
  pending[id] = docs[id];
  flush(id);
  if (!quiet) triggerRender();
}

export function later(id, patch) {
  docs[id] = { ...get(id), ...patch };
  pending[id] = docs[id];
  clearTimeout(timer[id]);
  timer[id] = setTimeout(() => flush(id), 700);
}

export async function loadInitialData() {
  Object.keys(docs).forEach(k => delete docs[k]);
  const [{ docs: loadedDocs }, { urls }] = await Promise.all([
    api.getDocs(),
    api.getPhotos().catch(() => ({ urls: {} }))
  ]);
  Object.entries(loadedDocs || {}).forEach(([id, v]) => {
    docs[id] = JSON.parse(JSON.stringify(v));
  });
  Object.assign(photoUrls, urls || {});
  if (!get('habitmeta').seeded && get('profile').name) {
    seedHabits();
  }
}

export const meta = i => ({ per: 7, min: 0, unit: '', ...get('habitmeta')[i] });

export function seedHabits() {
  const p = get('profile');
  if (!p.name || get('habitmeta').seeded) return;
  const h = [...(p.habits || [])];
  const m = { seeded: true };
  MYHABITS.forEach(([n, x]) => {
    let i = h.findIndex(v => v && v.trim().toLowerCase() === n.toLowerCase());
    if (i < 0) {
      i = h.length;
      h.push(n);
    }
    m[i] = x;
  });
  put('profile', { habits: h }, true);
  put('habitmeta', m, true);
}

export function toggleHabit(day, i, on) {
  const h = [...(get('d-' + day).habits || [])];
  for (let j = 0; j < i; j++) h[j] = !!h[j];
  h[i] = on;
  put('d-' + day, { habits: h });
}

export function setAmount(day, i, v) {
  const m = meta(i);
  put('d-' + day, { amt: { ...get('d-' + day).amt, [i]: v } }, true);
  if (m.min) toggleHabit(day, i, v >= m.min);
}

export function setWater(n) {
  const day = iso(new Date());
  put('d-' + day, { water: n }, true);
  habits(get('profile')).forEach(([, i]) => {
    if (meta(i).src === 'water') toggleHabit(day, i, n >= meta(i).min);
  });
  triggerRender();
}

export function habitStreak(i) {
  let c = new Date();
  let n = 0;
  if (!get('d-' + iso(c)).habits?.[i]) c = addDays(c, -1);
  while (get('d-' + iso(c)).habits?.[i]) {
    n++;
    c = addDays(c, -1);
  }
  return n;
}

export const gmeta = i => get('goalmeta')[i] || { mode: 'manual' };
export const gsave = (i, patch) => put('goalmeta', { [i]: { ...gmeta(i), ...patch } }, true);

export function gpc(i) {
  const m = gmeta(i);
  if (m.mode === 'number') return m.target ? Math.min(100, Math.round((m.cur || 0) / m.target * 100)) : 0;
  if (m.mode === 'steps') {
    const l = m.steps || [];
    return l.length ? Math.round(l.filter(x => x.done).length / l.length * 100) : 0;
  }
  return (get('progress').v || [0, 0, 0])[i] || 0;
}

export const workouts = () =>
  Object.keys(docs).filter(k => k.startsWith('wo-')).flatMap(k => docs[k].items || []);

export const weekDays = () => {
  const n = new Date();
  const mon = addDays(n, -((n.getDay() + 6) % 7));
  return [...Array(7)].map((_, i) => iso(addDays(mon, i)));
};

export const planMode = () => get('wplan').mode || 'mine';

export function planState() {
  const week = weekDays();
  const all = workouts().filter(w => week.includes(w.date));
  return MYPLAN.map(x => ({
    ...x,
    date: week[x.d],
    done: all.some(w => w.plan === x.k)
  }));
}

export function logWorkout(type, mins, date, extra = {}) {
  const k = 'wo-' + date.slice(0, 7);
  const dow = (asDate(date).getDay() + 6) % 7;
  const slot = MYPLAN.find(x => x.d === dow && x.type === type);
  let list = items(k);
  if (slot) {
    const old = list.find(w => w.date === date && w.plan === slot.k);
    if (!old) extra = { ...extra, plan: slot.k };
    else if (old.ticked && extra.km) {
      list = list.filter(w => w !== old);
      extra = { ...extra, plan: slot.k };
    }
  }
  put(k, { items: [...list, { id: newId(), type, mins, date, ...extra }] });
}

export function dayItems(k) {
  return [
    ...(get('d-' + k).events || []).map(t => ({ t, kol: false })),
    ...items('kol').filter(x => x.date === k).map(x => ({ t: x.title + ' · ' + (x.qty || 0) + ' KOL due', kol: true }))
  ];
}

export function score() {
  const list = todos();
  const days = new Set();
  let pts = (get('score').bank || 0) + list.filter(x => x.done).length * 10;
  for (const k in docs) {
    if (!k.startsWith('d-')) continue;
    const d = docs[k];
    const n = (d.habits || []).filter(Boolean).length;
    pts += n * 5;
    if (n || d.kept) days.add(k.slice(2));
  }
  list.forEach(x => { if (x.done && x.at) days.add(x.at); });
  workouts().forEach(w => days.add(w.date));
  let c = new Date();
  if (!days.has(iso(c))) c = addDays(c, -1);
  let streak = 0;
  while (days.has(iso(c))) {
    streak++;
    c = addDays(c, -1);
  }
  return { pts, streak, level: Math.floor(pts / 100) + 1 };
}

export async function exportBackup() {
  try {
    const data = { app: 'planner-2027', saved: new Date().toISOString(), docs };
    downloadJson('planner-2027-backup-' + iso(new Date()) + '.json', JSON.stringify(data, null, 1));
    state.backupMsg = 'Backup saved.';
  } catch {
    state.backupMsg = 'Could not save the backup here. Try on a computer browser.';
  }
  triggerRender();
}

export async function readBackup(file) {
  try {
    const j = JSON.parse(await file.text());
    if (j.app !== 'planner-2027' || !j.docs?.profile?.name) throw 0;
    state.pendingImport = Object.entries(j.docs).filter(
      ([k, v]) => /^[\w.-]+$/.test(k) && v && typeof v === 'object'
    );
    state.backupMsg = `Backup from ${String(j.saved).slice(0, 10)}: ${state.pendingImport.length} records. Importing replaces what has the same name.`;
  } catch {
    state.pendingImport = null;
    state.backupMsg = 'That file is not a Planner 2027 backup.';
  }
  triggerRender();
}

export async function setAvatar(file) {
  try {
    state.backupMsg = '';
    const blob = await shrinkImage(file);
    const res = await api.uploadPhoto(blob);
    if (res.url) photoUrls[res.id] = res.url;
    const old = get('profile').avatar;
    put('profile', { avatar: res.id });
    if (old) api.deletePhoto(old).catch(() => {});
  } catch {
    state.backupMsg = 'Photo upload failed. Try a JPG or PNG.';
    triggerRender();
  }
}

export async function uploadVisionPhotos(files) {
  state.uploading = true;
  state.upmsg = 'Uploading…';
  triggerRender();
  let failed = 0;
  for (const f of files) {
    try {
      const blob = await shrinkImage(f);
      const res = await api.uploadPhoto(blob);
      if (res.url) photoUrls[res.id] = res.url;
      const n = pins().length;
      put('vision', {
        items: [...pins(), { id: String(Date.now()), asset: res.id, x: (n % 3) * 28, y: (n * 70) % 420 }]
      });
    } catch {
      failed++;
    }
  }
  state.uploading = false;
  state.upmsg = failed ? failed + ' photo(s) failed to upload. Try JPG or PNG.' : '';
  triggerRender();
}

export function movePin(i, x, y) {
  const l = pins();
  if (!l[i]) return;
  l[i] = { ...l[i], x: Math.max(0, Math.min(60, x)), y: Math.max(0, Math.min(470, y)) };
  put('vision', { items: l });
}
