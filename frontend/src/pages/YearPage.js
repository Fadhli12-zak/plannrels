import { chips, moodChips, title } from '../components/ui.js';
import { MONTHS, MOODS } from '../core/constants.js';
import { get, state } from '../core/store.js';
import { asDate, fmt, iso } from '../core/utils.js';

export function YearPage() {
  const t = iso(new Date());

  return `${title('Year in dots')}${state.ysel ? `<section class="card"><h2>Mood on ${fmt(asDate(state.ysel), { day: 'numeric', month: 'long', year: 'numeric' })}</h2>${moodChips(state.ysel)}</section>` : '<p class="mute">Fill in today’s mood on the Today page. Tap a past dot to change that day.</p>'}
  ${chips('yr', [2026, 2027], state.yr)}<section class="card months">${MONTHS.map((b, m) => `<div><h2>${b}</h2><div class="dots">${[...Array(new Date(state.yr, m + 1, 0).getDate())].map((_, i) => {
    const k = iso(new Date(state.yr, m, i + 1));
    const mo = MOODS[get('d-' + k).mood];
    return `<button id="dt${k}" class="dot ${k === state.ysel ? 'sel' : ''}" data-dot="${k}" ${k > t ? 'disabled' : ''} aria-label="${i + 1} ${b}${mo ? ': ' + mo[0] : ''}" ${mo ? `style="background:${mo[1]}"` : ''}></button>`;
  }).join('')}</div></div>`).join('')}</section>`;
}
