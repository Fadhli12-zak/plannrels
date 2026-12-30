import { title } from '../components/ui.js';
import { get, habits, habitStreak, meta, state, weekDays } from '../core/store.js';
import { addDays, asDate, esc, fmt, iso } from '../core/utils.js';

export function HabitsPage(p) {
  const h = habits(p);
  const now = new Date();
  const t = iso(now);
  const week = [...Array(7)].map((_, i) => iso(addDays(now, i - 6)));
  const wk = weekDays();
  const d = get('d-' + t);
  const label = m => (m.per === 7 ? 'Daily' : m.per + ' days/week') + (m.min ? ` · at least ${m.min} ${esc(m.unit)}` : '');

  return `${title('Habits', `${h.filter(([, i]) => d.habits?.[i]).length}/${h.length} today`)}
  <section class="card"><form class="row head" id="addhabit" data-keep><input id="newhabit" placeholder="New habit" required maxlength="80" aria-label="New habit"><button class="main">Add habit</button></form></section>
  <div class="grid">${h.map(([n, i]) => {
    const m = meta(i);
    const c = wk.filter(k => get('d-' + k).habits?.[i]).length;
    const pc = Math.min(100, Math.round(c / m.per * 100));
    const val = m.src === 'water' ? d.water || 0 : d.amt?.[i] || '';
    return `<section class="card"><div class="row head"><input id="hn${i}" data-hname="${i}" value="${esc(n)}" maxlength="80" aria-label="Habit name"><button id="hx${i}" data-hdrop="${i}">${state.armed === 'h' + i ? 'Sure?' : '✕'}</button></div><p class="mute">${label(m)}</p>
    ${m.min ? `<div class="row"><input id="ha${i}" data-hamt="${i}" inputmode="decimal" value="${val}" placeholder="0" aria-label="Today in ${esc(m.unit)}" style="width:90px"><span>${esc(m.unit)} today</span>${d.habits?.[i] ? '<b>✓</b>' : ''}</div>` : ''}
    <div class="hgrid">${week.map(k => `<button id="hd${i}-${k}" data-hday="${i}" data-d="${k}" aria-pressed="${!!get('d-' + k).habits?.[i]}" aria-label="${fmt(asDate(k), { day: 'numeric', month: 'long' })}">${fmt(asDate(k), { weekday: 'narrow' })}<br>${+k.slice(8)}</button>`).join('')}</div><div class="bar"><i style="width:${pc}%"></i></div><div class="row between head"><span class="mute">${c}/${m.per} days this week</span><b>🔥 ${habitStreak(i)}</b></div>
    <details><summary>Edit target</summary><div class="fields"><label class="mute">Days per week<input id="hp${i}" data-hm="${i}" data-f="per" inputmode="numeric" value="${m.per}"></label><label class="mute">Daily amount<input id="hq${i}" data-hm="${i}" data-f="min" inputmode="decimal" value="${m.min || ''}" placeholder="none"></label><label class="mute">Unit<input id="hu${i}" data-hm="${i}" data-f="unit" value="${esc(m.unit)}" placeholder="pages, km…" maxlength="20"></label></div></details></section>`;
  }).join('')}</div>`;
}
