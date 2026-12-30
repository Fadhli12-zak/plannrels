import { climberTransform } from '../components/MountainHero.js';
import { renderBadges } from '../components/ui.js';
import { ICONS, SETUP_QUESTIONS, SHORT, TABS } from './constants.js';
import { attachEvents } from './events.js';
import { get, habits, loadInitialData, note, put, seedHabits, setRenderer, state, todayKey } from './store.js';
import { $, applyThemeColors, esc, fmt, iso } from './utils.js';
import { PAGES } from '../pages/index.js';

let currentUserId = 'default';
const onboardKey = () => `plannera:onboarding_done:${currentUserId}`;

function renderSetup() {
  const [k, label, ph] = SETUP_QUESTIONS[state.step];
  const n = k === 'goals' ? 3 : k === 'habits' ? 4 : 1;
  $('app').innerHTML = `<main><form class="card setup" id="sf"><p class="mute">${state.step + 1} of ${SETUP_QUESTIONS.length}</p><h1>${label}</h1>${[...Array(n)].map((_, i) => `<div class="row"><input id="f${i}" required maxlength="80" aria-label="${ph} ${i + 1}" placeholder="${ph}" value="${esc(n > 1 ? state.draft[k]?.[i] : state.draft[k])}"></div>`).join('')}<div class="row">${state.step ? '<button type="button" id="back">Back</button>' : ''}<button class="main">${state.step < 3 ? 'Next' : 'Create my planner'}</button></div></form></main>`;
  const keep = () => {
    const v = [...$('sf').querySelectorAll('input')].map(e => e.value.trim());
    state.draft[k] = n > 1 ? v : v[0];
  };
  $('sf').onsubmit = e => {
    e.preventDefault();
    keep();
    if (state.step < 3) { state.step++; renderSetup(); }
    else {
      put('profile', { ...state.draft, onboardingDone: true }, true);
      try { localStorage.setItem(onboardKey(), '1'); } catch {}
      seedHabits();
      render();
    }
  };
  if ($('back')) $('back').onclick = () => { keep(); state.step--; renderSetup(); };
}

export function render() {
  if (state.drag || !$('app')) return;
  const p = get('profile');
  const alreadyOnboarded = !!p.onboardingDone || !!p.name || localStorage.getItem(onboardKey()) === '1';
  if (!alreadyOnboarded) {
    if (!$('sf')) renderSetup();
    return;
  }
  if (!p.name) {
    // Safety fallback: never re-show onboarding if user already completed it
    put('profile', { name: 'Friend', onboardingDone: true }, true);
    return;
  }
  applyThemeColors(p);
  const id = document.activeElement?.id;
  const half = [...document.querySelectorAll('[data-keep] input,[data-keep] select')].map(e => [e.id, e.value]);
  const name = TABS[state.tab];

  $('app').innerHTML = `<nav aria-label="Menu"><b>2027</b><small>PLANNER</small>${TABS.map((t, i) => `<button id="n${i}" data-tab="${i}" class="${t === 'Money' ? 'sep' : ''}" ${i === state.tab ? 'aria-current="page"' : ''}><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[i]}"/></svg><span>${innerWidth <= 760 ? SHORT[t] || t : t}</span></button>`).join('')}</nav><main class="${state.shown === state.tab ? '' : 'fade'}"><div class="top"><span class="date">${fmt(new Date(), { weekday: 'long', day: 'numeric', month: 'long' })}</span>${renderBadges()}</div>${PAGES[name](p)}</main>`;

  if (state.shown !== state.tab) scrollTo(0, 0);
  state.shown = state.tab;

  half.forEach(([i, v]) => {
    if (v && $(i) && !(i === 'tx-date' && !v.startsWith(state.ym))) $(i).value = v;
  });

  if (name === 'Today') {
    const h = habits(p);
    const d = get(todayKey());
    const t = h.length ? h.filter(([, i]) => d.habits?.[i]).length / h.length : 0;
    if ($('climber')) {
      void $('climber').getBoundingClientRect();
      $('climber').style.transform = climberTransform(t);
    }
    state.lastT = t;
  }

  if (id) $(id)?.focus({ preventScroll: true });
  if (innerWidth <= 760) {
    const m = document.querySelector('nav');
    const c = m?.querySelector('[aria-current]');
    if (c) m.scrollLeft = c.offsetLeft - m.clientWidth / 2 + c.clientWidth / 2;
  }
}

let rolloverTimer = null;

export async function mountPlanner(user) {
  currentUserId = user?.id || 'default';
  setRenderer(render);
  attachEvents();

  let day = iso(new Date());
  clearInterval(rolloverTimer);
  rolloverTimer = setInterval(() => {
    const n = iso(new Date());
    if (n !== day) { day = n; render(); }
  }, 15000);

  try {
    await loadInitialData();
    note('');
    render();
  } catch (err) {
    const msg = err?.message || 'Your data could not be read. Reload this page.';
    note(msg);
    if ($('app')) {
      $('app').innerHTML = `<main><div class="card"><h2>Gagal membaca data</h2><p class="mute">${esc(msg)}</p><div class="row"><button class="main" onclick="location.reload()">Reload</button><button onclick="window.plannerLogout?.()">Log out</button></div></div></main>`;
    }
  }

  return () => {
    clearInterval(rolloverTimer);
  };
}
