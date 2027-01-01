import { api } from './api.js';
import { CATS, THEMES } from './constants.js';
import {
  docs,
  editItem,
  exportBackup,
  flush,
  get,
  gmeta,
  gsave,
  items,
  later,
  logWorkout,
  meta,
  movePin,
  pins,
  planState,
  put,
  readBackup,
  resetList,
  rkey,
  setAvatar,
  setAmount,
  setWater,
  state,
  todos,
  toggleHabit,
  triggerRender,
  uploadVisionPhotos,
  weekDays
} from './store.js';
import { $, applyThemeColors, clean, confetti, digits, esc, iso, newId, parseKm, parseTime } from './utils.js';
import { TABS } from './constants.js';

let attached = false;

export function attachEvents() {
  if (attached) return;
  attached = true;

  // Drag & drop Vision Board pins
  document.addEventListener('pointerdown', e => {
    const el = e.target.closest('.pin');
    if (!el || e.target.closest('button')) return;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    state.drag = {
      el,
      i: +el.dataset.pin,
      px: e.clientX,
      py: e.clientY,
      x: el.offsetLeft,
      y: el.offsetTop,
      w: $('board').clientWidth
    };
  });

  document.addEventListener('pointermove', e => {
    const d = state.drag;
    if (!d) return;
    d.nx = Math.max(0, Math.min(60, (d.x + e.clientX - d.px) / d.w * 100));
    d.ny = Math.max(0, Math.min(470, d.y + e.clientY - d.py));
    d.el.style.left = d.nx + '%';
    d.el.style.top = d.ny + 'px';
  });

  for (const ev of ['pointerup', 'pointercancel']) {
    document.addEventListener(ev, () => {
      const d = state.drag;
      state.drag = null;
      if (d && d.nx != null) movePin(d.i, d.nx, d.ny);
    });
  }

  document.addEventListener('keydown', e => {
    const el = e.target.closest?.('.pin');
    const k = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
    if (!el || !k || e.target !== el) return;
    e.preventDefault();
    const x = pins()[el.dataset.pin];
    movePin(+el.dataset.pin, x.x + k[0], x.y + k[1]);
  });

  // Click actions
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const s = b.dataset;
    const plan = patch => put('wplan', patch);

    if (s.tab) { state.tab = +s.tab; state.armed = null; state.ysel = null; state.moneyView = 'overview'; triggerRender(); }
    else if (s.go) { state.tab = TABS.indexOf(s.go); triggerRender(); }
    else if (s.logout) { window.plannerLogout?.(); }
    else if (s.del) {
      const l = todos();
      const [x] = l.splice(+s.del, 1);
      if (x?.done) {
        put('score', { bank: (get('score').bank || 0) + 10 }, true);
        if (x.at) put('d-' + x.at, { kept: true }, true);
      }
      put('todos', { items: l });
    }
    else if (s.mood) {
      const m = +s.mood;
      put('d-' + s.d, { mood: get('d-' + s.d).mood === m ? null : m });
    }
    else if (s.dot) { state.ysel = s.dot; triggerRender(); scrollTo({ top: 0, behavior: 'smooth' }); }
    else if (s.yr) { state.yr = +s.yr; triggerRender(); }
    else if (s.kplus) {
      const x = items('kol').find(a => a.id === s.kplus);
      put('kol', { items: editItem('kol', x.id, { done: Math.min(x.qty || 0, (x.done || 0) + 1) }) });
    }
    else if (s.gmode) { const [i, m] = s.gmode.split(':'); gsave(i, { mode: m }); triggerRender(); }
    else if (s.stdel) { const l = [...gmeta(s.stdel).steps]; l.splice(+s.j, 1); gsave(s.stdel, { steps: l }); triggerRender(); }
    else if (s.water) setWater(Math.max(0, Math.min(8, (get('d-' + iso(new Date())).water || 0) + +s.water)));
    else if (s.scene) put('ui', { scene: s.scene === 'auto' ? '' : s.scene });
    else if (s.theme2) { const t = THEMES.find(x => x[0] === s.theme2); put('profile', { theme1: t[1], theme2: t[2] }); }
    else if (s.noava) {
      const old = get('profile').avatar;
      put('profile', { avatar: '' });
      if (old) api.deletePhoto(old).catch(() => {});
    }
    else if (s.export) exportBackup();
    else if (s.noimport) { state.pendingImport = null; state.backupMsg = ''; triggerRender(); }
    else if (s.doimport) {
      const list = state.pendingImport || [];
      state.pendingImport = null;
      for (const [k, v] of list) {
        docs[k] = clean(v);
        put(k, docs[k], true);
        flush(k);
      }
      state.backupMsg = 'Backup imported.';
      triggerRender();
    }
    else if (s.rdel) put('resetlist', { items: resetList().filter(x => x.id !== s.rdel) });
    else if (s.wtype) { state.wpick.type = s.wtype; triggerRender(); }
    else if (s.wmins) { state.wpick.mins = +s.wmins; triggerRender(); }
    else if (s.wmode) plan({ mode: s.wmode });
    else if (s.reset) {
      if (state.armed !== 'reset') { state.armed = 'reset'; triggerRender(); return; }
      state.armed = null;
      const week = weekDays();
      for (const k of Object.keys(docs).filter(k => k.startsWith('wo-'))) {
        const keep = items(k).filter(w => !(w.ticked && week.includes(w.date)));
        if (keep.length !== items(k).length) put(k, { items: keep }, true);
      }
      put('wk-' + week[0], { rest: false });
    }
    else if (s.wgoal) plan({ goal: s.wgoal });
    else if (s.wlevel) plan({ level: s.wlevel });
    else if (s.wdays) plan({ days: +s.wdays });
    else if (s.wlen) plan({ mins: +s.wlen });
    else if (s.shuffle) plan({ shift: ((get('wplan').shift || 0) + 1) % 5 });
    else if (s.plan) logWorkout(s.plan, get('wplan').mins || 30, s.d);
    else if (s.unwo) { const k = 'wo-' + s.d.slice(0, 7); put(k, { items: items(k).filter(x => x.id !== s.unwo) }); }
    else if (s.hday) toggleHabit(s.d, +s.hday, !get('d-' + s.d).habits?.[+s.hday]);
    else if (s.hdrop) {
      if (state.armed === 'h' + s.hdrop) {
        state.armed = null;
        const h = [...get('profile').habits];
        h[+s.hdrop] = '';
        put('profile', { habits: h });
      } else {
        state.armed = 'h' + s.hdrop;
        triggerRender();
      }
    }
    else if (s.fbook) { state.filter.books = s.fbook; triggerRender(); }
    else if (s.fshow) { state.filter.movies = s.fshow; triggerRender(); }
    else if (s.ep) {
      const x = items('movies').find(a => a.id === s.ep);
      const ep = x.eps ? Math.min(x.eps, (x.ep || 0) + 1) : (x.ep || 0) + 1;
      put('movies', { items: editItem('movies', x.id, { ep, status: x.eps && ep >= x.eps ? 'Selesai' : 'Sedang nonton' }) });
    }
    else if (s.rm) put(s.rm, { items: items(s.rm).filter(x => x.id !== s.id) });
    else if (s.goal) {
      const v = [...(get('progress').v || [0, 0, 0])];
      v[s.goal] = Math.max(0, Math.min(100, v[s.goal] + +s.by));
      put('progress', { v });
    }
    else if (s.month) {
      state.cm = iso(new Date(+state.cm.slice(0, 4), +state.cm.slice(5) - 1 + +s.month, 1)).slice(0, 7);
      state.sel = state.cm + '-01';
      triggerRender();
    }
    else if (s.day) { state.sel = s.day; triggerRender(); }
    else if (s.evdel) {
      const l = [...get('d-' + state.sel).events];
      l.splice(+s.evdel, 1);
      put('d-' + state.sel, { events: l });
    }
    else if (s.ym) {
      state.ym = iso(new Date(+state.ym.slice(0, 4), +state.ym.slice(5) - 1 + +s.ym, 1)).slice(0, 7);
      triggerRender();
    }
    else if (s.moneyview) {
      state.moneyView = s.moneyview;
      state.txPage = 0;
      triggerRender();
      scrollTo({ top: 0, behavior: 'smooth' });
    }
    else if (s.txmode) {
      state.txMode = s.txmode;
      state.txPage = 0;
      triggerRender();
    }
    else if (s.txtypefilter) {
      state.txTypeFilter = s.txtypefilter;
      triggerRender();
    }
    else if (s.txpage != null) {
      state.txPage = Math.max(0, +s.txpage);
      triggerRender();
    }
    else if (s.txedit) {
      state.editingTxId = s.txedit;
      triggerRender();
    }
    else if (s.txcancel) {
      state.editingTxId = null;
      triggerRender();
    }
    else if (s.drop) {
      if (state.armed === s.drop) {
        state.armed = null;
        put('social', { items: items('social').filter(x => x.id !== s.drop) });
      } else {
        state.armed = s.drop;
        triggerRender();
      }
    }
    else if (s.unlog) {
      const x = items('social').find(a => a.id === s.unlog);
      const logs = { ...x.logs };
      delete logs[s.d];
      put('social', { items: editItem('social', x.id, { logs }) });
    }
    else if (s.unpin) {
      const x = items('vision').find(v => v.id === s.unpin);
      put('vision', { items: items('vision').filter(v => v.id !== s.unpin) });
      if (x) api.deletePhoto(x.asset).catch(() => {});
    }
  });

  // Form submissions
  document.addEventListener('submit', e => {
    const f = e.target;
    if (f.id === 'sf' || f.dataset.react) return;
    e.preventDefault();
    const take = id => {
      const v = $(id).value.trim();
      if (v) $(id).value = '';
      return v;
    };

    if (f.id === 'add') { const t = take('new'); if (t) put('todos', { items: [...todos(), { text: t, done: false }] }); }
    else if (f.id === 'addev') { const t = take('newev'); if (t) put('d-' + state.sel, { events: [...(get('d-' + state.sel).events || []), t] }); }
    else if (f.id === 'addhabit') { const t = take('newhabit'); if (t) put('profile', { habits: [...(get('profile').habits || []), t] }); }
    else if (f.id === 'addreset') { const t = take('newreset'); if (t) put('resetlist', { items: [...resetList(), { id: newId(), title: t }] }); }
    else if (f.id === 'wlog') {
      const d = $('wdate').value;
      if (!d) return;
      const km = $('wkm') ? parseKm($('wkm').value) : 0;
      const secs = $('wtime') ? parseTime($('wtime').value) : 0;
      const extra = {};
      if (km) extra.km = km;
      if (secs) extra.secs = secs;
      if ($('wkm')) $('wkm').value = $('wtime').value = '';
      logWorkout(state.wpick.type, secs ? Math.round(secs / 60) : state.wpick.mins, d, extra);
    }
    else if (f.id === 'save') {
      const n = digits(take('amt'));
      if (n) put('money', { saved: Math.max(0, (get('money').saved || 0) + n * +(e.submitter?.value || 1)) });
    }
    else if (f.id === 'addtx') {
      const amt = digits($('tx-amt').value);
      const text = $('tx-note').value.trim();
      const date = $('tx-date').value;
      if (!amt || !date) return;
      const k = 'tx-' + date.slice(0, 7);
      const x = { id: newId(), type: $('tx-type').value, cat: $('tx-cat').value, amt, note: text, date };
      $('tx-amt').value = $('tx-note').value = '';
      $('tx-type').value = 'out';
      state.ym = date.slice(0, 7);
      put(k, { items: [...items(k), x] });
    }
    else if (f.id === 'edittx') {
      const oldDoc = f.dataset.doc;
      const id = f.dataset.id;
      const amt = digits($('etx-amt').value);
      const date = $('etx-date').value;
      if (!amt || !date) return;
      const newDoc = 'tx-' + date.slice(0, 7);
      const updated = {
        id,
        type: $('etx-type').value,
        cat: $('etx-cat').value,
        amt,
        note: $('etx-note').value.trim(),
        date
      };
      state.editingTxId = null;
      if (newDoc === oldDoc) {
        put(oldDoc, { items: editItem(oldDoc, id, updated) });
      } else {
        put(oldDoc, { items: items(oldDoc).filter(x => x.id !== id) }, true);
        put(newDoc, { items: [...items(newDoc), updated] });
      }
    }
    else if (f.dataset.add) {
      const k = f.dataset.add;
      const name = take(k + '-title');
      if (!name) return;
      const x = { id: newId(), title: name };
      if (k === 'movies') Object.assign(x, { type: $('movies-type').value, status: 'Mau nonton' });
      if (k === 'books') { x.status = 'Mau baca'; state.filter.books = 'All'; }
      if (k === 'movies') state.filter.movies = 'All';
      if (k === 'kol') Object.assign(x, { qty: digits(take('kol-qty')), done: 0, date: take('kol-date') });
      if (k === 'social') {
        Object.assign(x, {
          niche: take('social-niche'),
          platform: $('social-platform').value,
          target: digits(take('social-target')),
          logs: { [iso(new Date())]: digits(take('social-now')) }
        });
      }
      put(k, { items: [...items(k), x] });
    }
    else if (f.dataset.step) {
      const i = f.dataset.step;
      const t = take('ns' + i);
      if (t) { gsave(i, { steps: [...(gmeta(i).steps || []), { t, done: false }] }); triggerRender(); }
    }
    else if (f.dataset.log) {
      const id = f.dataset.log;
      const v = take('log' + id);
      if (!/\d/.test(v)) return;
      const x = items('social').find(a => a.id === id);
      put('social', { items: editItem('social', id, { logs: { ...x.logs, [iso(new Date())]: digits(v) } }) });
    }
  });

  // Change events
  document.addEventListener('change', e => {
    const el = e.target;
    const s = el.dataset;
    if (el.checked && el.classList.contains('tick')) setTimeout(() => $(el.id)?.classList.add('pop'));

    if (el.id === 'photo') { if (el.files.length) uploadVisionPhotos([...el.files]); }
    else if (el.id === 'bookgoal') { put('bookgoal', { n: digits(el.value) }, true); setTimeout(triggerRender, 200); }
    else if (el.id === 'rmonth') { state.rm = +el.value; setTimeout(triggerRender); }
    else if (el.id === 'avatar') { if (el.files[0]) setAvatar(el.files[0]); }
    else if (el.id === 'import') { if (el.files[0]) readBackup(el.files[0]); }
    else if (s.rdone) put(rkey(), { done: { ...get(rkey()).done, [s.rdone]: el.checked } });
    else if (el.id === 'moodday') { if (el.value && el.value <= iso(new Date())) { state.ysel = el.value; state.yr = +state.ysel.slice(0, 4); setTimeout(triggerRender, 200); } }
    else if (el.id === 'tx-type') $('tx-cat').innerHTML = CATS[el.value].map(c => `<option>${esc(c)}</option>`).join('');
    else if (el.id === 'etx-type') $('etx-cat').innerHTML = CATS[el.value].map(c => `<option>${esc(c)}</option>`).join('');
    else if (el.id === 'tx-from') { state.txFrom = el.value; triggerRender(); }
    else if (el.id === 'tx-to') { state.txTo = el.value; triggerRender(); }
    else if (s.hamt) {
      const v = parseFloat(el.value.replace(',', '.')) || 0;
      const day = iso(new Date());
      if (meta(+s.hamt).src === 'water') setWater(Math.max(0, Math.min(8, Math.round(v))));
      else { setAmount(day, +s.hamt, v); setTimeout(triggerRender, 200); }
    }
    else if (s.hm) {
      let v = el.value.trim();
      if (s.f === 'per') v = Math.max(1, Math.min(7, digits(v) || 7));
      if (s.f === 'min') v = parseFloat(v.replace(',', '.')) || 0;
      put('habitmeta', { [s.hm]: { ...meta(s.hm), [s.f]: v } }, true);
      setTimeout(triggerRender, 200);
    }
    else if (s.gf) { gsave(s.gf, { [s.f]: s.f === 'unit' ? el.value.trim() : digits(el.value) }); setTimeout(triggerRender, 200); }
    else if (s.stdone) { const l = [...gmeta(s.stdone).steps]; l[s.j] = { ...l[s.j], done: el.checked }; gsave(s.stdone, { steps: l }); setTimeout(triggerRender, 200); }
    else if (s.list && el.type === 'date') { put(s.list, { items: editItem(s.list, s.id, { [s.f]: el.value }) }, true); setTimeout(triggerRender, 200); }
    else if (s.money) { put('money', { [s.money]: digits(el.value) }, true); setTimeout(triggerRender, 200); }
    else if (s.list && (el.tagName === 'SELECT' || 'num' in s)) { put(s.list, { items: editItem(s.list, s.id, { [s.f]: 'num' in s ? digits(el.value) : el.value }) }, true); setTimeout(triggerRender, 200); }
    else if (s.todo) {
      const l = todos();
      l[s.todo] = { ...l[s.todo], done: el.checked, at: el.checked ? iso(new Date()) : null };
      put('todos', { items: l });
      if (el.checked && l.every(x => x.done)) confetti();
    }
    else if (s.pl) {
      const x = planState().find(p => p.k === s.pl);
      const k = 'wo-' + x.date.slice(0, 7);
      if (el.checked) put(k, { items: [...items(k), { id: newId(), type: x.type, mins: x.min, date: x.date, plan: x.k, ticked: true }] });
      else {
        const week = weekDays();
        for (const m of Object.keys(docs).filter(m => m.startsWith('wo-'))) {
          const l = items(m);
          const hit = w => w.plan === x.k && week.includes(w.date);
          if (l.some(hit)) put(m, { items: l.filter(w => !(hit(w) && w.ticked)).map(w => { if (!hit(w)) return w; const { plan, ...rest } = w; return rest; }) }, true);
        }
        triggerRender();
      }
    }
    else if (s.rest) put('wk-' + weekDays()[0], { rest: el.checked });
    else if (s.rungoal) {
      const v = s.rungoal === 'km' ? parseKm(el.value) || 10 : el.value.trim();
      put('rungoal', { [s.rungoal]: v }, true);
      setTimeout(triggerRender, 200);
    }
    else if (s.habit) toggleHabit(iso(new Date()), +s.habit, el.checked);
  });

  // Live typing (debounced)
  document.addEventListener('input', e => {
    const el = e.target;
    const s = el.dataset;
    if (el.id === 'journal') later('d-' + iso(new Date()), { journal: el.value });
    else if (s.reflect) later(rkey(), { [s.reflect]: el.value });
    else if (s.rtitle) later('resetlist', { items: resetList().map(x => x.id === s.rtitle ? { ...x, title: el.value } : x) });
    else if (s.text) { const l = todos(); l[s.text] = { ...l[s.text], text: el.value }; later('todos', { items: l }); }
    else if (s.ev) { const l = [...get('d-' + state.sel).events]; l[s.ev] = el.value; later('d-' + state.sel, { events: l }); }
    else if (s.list) { if (el.tagName === 'INPUT' && !('num' in s)) later(s.list, { items: editItem(s.list, s.id, { [s.f]: el.value }) }); }
    else if (s.hname) { if (!el.value.trim()) return; const h = [...get('profile').habits]; h[+s.hname] = el.value; later('profile', { habits: h }); }
    else if (s.set) {
      const p = get('profile');
      let v = el.value;
      if (s.i != null) { v = [...p[s.set]]; v[s.i] = el.value; }
      if (s.set === 'name' && !v.trim()) return;
      later('profile', { [s.set]: v });
      applyThemeColors(get('profile'));
    }
  });
}
