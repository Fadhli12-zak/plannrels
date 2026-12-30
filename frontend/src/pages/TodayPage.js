import { renderMountainHero } from '../components/MountainHero.js';
import { moodChips, planRow, ring, title } from '../components/ui.js';
import { get, habits, items, planMode, planState, todos, weekDays, workouts } from '../core/store.js';
import { esc, iso } from '../core/utils.js';

export function TodayPage(p) {
  const t = iso(new Date());
  const d = get('d-' + t);
  const list = todos();
  const h = habits(p);
  const done = h.filter(([, i]) => d.habits?.[i]).length;
  const week = weekDays();
  const mine = planMode() === 'mine';
  const wk = mine ? planState().filter(x => x.done).length : workouts().filter(w => week.includes(w.date)).length;
  const goal = mine ? 8 : get('wplan').days || 3;
  const reading = items('books').find(b => b.status === 'Sedang baca');
  const watching = items('movies').find(m => m.status === 'Sedang nonton');
  const tile = (go, pc, txt, name, sub) =>
    `<button data-go="${go}">${ring(pc, txt)}<span>${name}<small>${sub}</small></span></button>`;

  return `${title('Hello, ' + esc(p.name), `${done}/${h.length} habits`)}<p class="mute" style="margin-top:-10px">2027 word: <b>${esc(p.word)}</b></p>
  ${renderMountainHero(p, d)}
  <div class="tiles">${tile('Workout', wk / goal * 100, wk, 'Workouts', `${wk} of ${goal} sessions this week`)}${tile('Habits', h.length ? done / h.length * 100 : 0, done, 'Habits', h.length - done ? `${h.length - done} left today` : 'All done today')}${tile('Books', reading?.total ? (reading.page || 0) / reading.total * 100 : 0, '📖', 'Reading', esc(reading?.title || 'Pick a book'))}${tile('Watchlist', watching?.eps ? (watching.ep || 0) / watching.eps * 100 : 0, '▶', 'Watching', esc(watching?.title || 'Pick something'))}</div>
  ${planMode() === 'mine' ? `<section class="card"><h2>Today’s training</h2>${planState().filter(x => x.date === t).map(x => planRow(x, t)).join('') || '<p class="mute">Rest day. Fasting and full rest.</p>'}</section>` : ''}
  <section class="card"><h2>Daily habits</h2><div class="hlist">${h.map(([n, i]) => `<label class="row"><input type="checkbox" class="tick" id="h${i}" data-habit="${i}" ${d.habits?.[i] ? 'checked' : ''}><span>${esc(n)}</span></label>`).join('') || '<p class="mute">Add habits on the Habits page.</p>'}</div></section>
  <div class="cols"><div class="col"><section class="card grow o1"><h2>To-do</h2>${list.map((x, i) => `<div class="row"><input type="checkbox" class="tick" id="tc${i}" data-todo="${i}" ${x.done ? 'checked' : ''} aria-label="Done"><input id="tt${i}" data-text="${i}" class="${x.done ? 'done' : ''}" value="${esc(x.text)}" aria-label="To-do text"><button data-del="${i}" aria-label="Delete">✕</button></div>`).join('') || '<p class="mute">Nothing yet. Add your first one below.</p>'}<form class="row" id="add" data-keep><input id="new" placeholder="Add a to-do" required aria-label="New to-do"><button class="main">Add</button></form></section><section class="card o3"><h2>Water</h2><div class="water"><button id="glass" data-water="1" aria-label="Add one glass, now ${d.water || 0} of 8"><i style="height:${(d.water || 0) * 12.5}%"></i></button><div><div class="pct">${d.water || 0}/8</div><p class="mute">${(d.water || 0) >= 8 ? 'Daily target reached.' : 'Tap the glass after each drink.'}</p><button id="unwater" data-water="-1" ${d.water ? '' : 'hidden'}>Undo</button></div></div></section></div>
  <div class="col"><section class="card o2"><h2>How was today?</h2>${moodChips(t)}</section><section class="card grow o4"><h2>Journal</h2><textarea id="journal" rows="5" style="margin-top:10px" aria-label="Today's journal" placeholder="Today…">${esc(d.journal)}</textarea></section></div></div>`;
}
