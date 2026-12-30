import { title } from '../components/ui.js';
import { MONTHS } from '../core/constants.js';
import { dayItems, get, state } from '../core/store.js';
import { asDate, esc, fmt, iso } from '../core/utils.js';

export function CalendarPage() {
  const y = +state.cm.slice(0, 4);
  const mo = +state.cm.slice(5) - 1;
  const first = (new Date(y, mo, 1).getDay() + 6) % 7;
  const len = new Date(y, mo + 1, 0).getDate();
  const ev = get('d-' + state.sel).events || [];
  const t = iso(new Date());
  const days = [...Array(len)].map((_, i) => {
    const k = iso(new Date(y, mo, i + 1));
    return { k, list: dayItems(k) };
  });
  const busyDays = days.filter(x => x.list.length);
  const totalPlans = busyDays.reduce((a, x) => a + x.list.length, 0);

  return `${title('Calendar', totalPlans + (totalPlans === 1 ? ' plan' : ' plans'))}<section class="card"><div class="row between head"><button id="prev" data-month="-1" aria-label="Previous month">‹</button><h2>${MONTHS[mo]} ${y}</h2><button id="next" data-month="1" aria-label="Next month">›</button></div><div class="cal">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(x => `<small>${x}</small>`).join('')}${'<span></span>'.repeat(first)}${days.map(({ k, list }, i) => `<button id="c${k}" data-day="${k}" aria-pressed="${k === state.sel}" class="${k === t ? 'now' : ''}">${i + 1}${list.slice(0, 2).map(x => `<span class="ev ${x.kol ? 'kol' : ''}">${esc(x.t)}</span>`).join('')}${list.length > 2 ? `<small>+${list.length - 2}</small>` : ''}</button>`).join('')}</div></section>
  <div class="grid"><section class="card"><h2>Overview · ${MONTHS[mo]}</h2>${busyDays.map(x => `<div class="plan ${x.k === t ? 'now' : ''}"><b>${+x.k.slice(8)}</b><div>${x.list.map(e => `<div>${e.kol ? '💼' : '•'} ${esc(e.t)}</div>`).join('')}<small>${fmt(asDate(x.k), { weekday: 'long' })}</small></div></div>`).join('') || '<p class="mute">Nothing planned this month yet.</p>'}</section>
  <section class="card"><h2>${fmt(asDate(state.sel), { weekday: 'long', day: 'numeric', month: 'long' })}</h2>${ev.map((x, i) => `<div class="row"><input id="e${i}" data-ev="${i}" value="${esc(x)}" aria-label="Plan"><button data-evdel="${i}" aria-label="Delete">✕</button></div>`).join('') || '<p class="mute">No plans on this day.</p>'}<form class="row" id="addev" data-keep><input id="newev" placeholder="Add a plan" required aria-label="New plan"><button class="main">Add</button></form></section></div>`;
}
