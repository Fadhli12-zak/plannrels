import { chips, planRow, ring, title } from '../components/ui.js';
import { CLASSES, DAYSETS, FOCUS, POOL, WTYPES } from '../core/constants.js';
import { get, planMode, planState, state, weekDays, workouts } from '../core/store.js';
import { asDate, clock, esc, fmt, iso, pace, parseTime } from '../core/utils.js';

export function WorkoutPage() {
  const s = { goal: 'Stay active', level: 'Beginner', days: 3, mins: 30, shift: 0, ...get('wplan') };
  const week = weekDays();
  const all = workouts();
  const wk = all.filter(w => week.includes(w.date));
  const t = iso(new Date());
  const mins = week.map(d => wk.filter(w => w.date === d).reduce((a, w) => a + w.mins, 0));
  const max = Math.max(60, ...mins);
  const total = mins.reduce((a, b) => a + b, 0);
  let n = 0;

  const plan = week.map((d, i) => {
    const on = DAYSETS[s.days].includes(i);
    const x = on ? POOL[s.goal][(n++ + s.shift) % 5] : null;
    const done = all.some(w => w.date === d);
    return `<div class="plan ${d === t ? 'now' : ''}"><b>${fmt(asDate(d), { weekday: 'short' })}</b><div>${x ? `<b>${x[0]}</b><small>${x[1]} · ${s.mins} min${x[0] === 'Strength' ? ` · ${s.level === 'Beginner' ? '2 sets of 8–10' : '3 sets of 10–12'}` : s.level === 'Beginner' ? ' · easy pace' : ' · moderate pace'}</small>` : '<b>Rest</b><small>Recover, or stretch gently</small>'}</div>${done ? '<span>✓ Done</span>' : x && d <= t ? `<button id="p${d}" data-plan="${x[0]}" data-d="${d}">Mark done</button>` : ''}</div>`;
  }).join('');

  const hist = [...all].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
  const mine = planMode() === 'mine';
  const ps = planState();
  const rest = !!get('wk-' + week[0]).rest;
  const doneN = ps.filter(x => x.done).length + (rest ? 1 : 0);
  const runs = all.filter(w => w.type === 'Run' && w.km).sort((a, b) => a.date.localeCompare(b.date));
  const wkKm = Math.round(runs.filter(w => week.includes(w.date)).reduce((a, w) => a + w.km, 0) * 100) / 100;
  const longest = Math.max(0, ...runs.map(w => w.km));
  const timed = runs.filter(w => w.secs);
  const best = timed.length ? Math.min(...timed.map(w => w.secs / w.km)) : 0;
  const last = timed.slice(-8);
  const slow = Math.max(1, ...last.map(w => w.secs / w.km));
  const goalKm = get('rungoal').km || 10;
  const goalPace = get('rungoal').pace || '';
  const count = ks => ps.filter(x => ks.includes(x.k) && x.done).length;
  const targets = [
    ['Outdoor runs', count(['tr', 'fr', 'sa', 'su']), 4],
    ['Strength', count(['tl', 'fu']), 2],
    ['Hiking conditioning', count(['wc']), 1],
    ['Yoga', count(['wy']), 1]
  ];
  const day = new Date().getDate();
  const jan = t.startsWith('2027-01');

  return `${title('Workout', mine ? `${doneN}/9 this week` : `${wk.length}/${s.days} this week`)}
  ${chips('wmode', ['mine', 'auto'], planMode(), v => v === 'mine' ? 'My running plan' : 'Auto suggestions')}
  <section class="card"><h2>Running progress</h2><div class="stats"><div><div class="pct">${wkKm}</div><p class="mute">km this week</p></div><div><div class="pct">${longest}</div><p class="mute">longest km</p></div><div><div class="pct">${best ? clock(Math.round(best)) : '–'}</div><p class="mute">best pace /km</p></div></div>
  <p class="mute">Long run goal: ${longest} of ${goalKm} km</p><div class="bar"><i style="width:${Math.min(100, longest / goalKm * 100)}%"></i></div>
  <div class="fields"><label class="mute">Distance goal (km)<input id="goalkm" data-rungoal="km" inputmode="decimal" value="${goalKm}"></label><label class="mute">Target pace (min:sec per km)<input id="goalpace" data-rungoal="pace" value="${esc(goalPace)}" placeholder="e.g. 7:30"></label></div>
  ${goalPace && best ? `<p class="mute">${best <= parseTime(goalPace) ? 'Target pace reached on your best run.' : clock(Math.round(best - parseTime(goalPace))) + ' per km from your target.'}</p>` : ''}
  ${last.length ? `<p class="mute">Pace of your last ${last.length} runs (shorter bar = faster)</p><div class="week">${last.map(w => `<div><span>${clock(Math.round(w.secs / w.km))}</span><i style="height:${w.secs / w.km / slow * 65}%"></i>${+w.date.slice(8)}/${+w.date.slice(5, 7)}</div>`).join('')}</div>` : '<p class="mute">Log a run with distance and time to see your pace.</p>'}</section>
  <div class="grid"><section class="card"><h2>This week</h2><div class="row">${ring(mine ? doneN / 9 * 100 : wk.length / s.days * 100, wk.length, 'xl')}<div><div class="pct">${total}</div><p class="mute">minutes moved</p></div></div><div class="week">${week.map((d, i) => `<div><i class="${mins[i] ? '' : 'zero'}" style="height:${mins[i] / max * 80}%" title="${mins[i]} min"></i>${fmt(asDate(d), { weekday: 'narrow' })}</div>`).join('')}</div></section>
  <section class="card"><h2>Log a workout</h2>${chips('wtype', WTYPES, state.wpick.type)}${chips('wmins', [15, 30, 45, 60, 90], state.wpick.mins, v => v + ' min')}<form id="wlog" data-keep>${state.wpick.type === 'Run' ? '<div class="fields"><input id="wkm" inputmode="decimal" placeholder="Distance (km)" aria-label="Distance in km"><input id="wtime" placeholder="Time (mm:ss)" aria-label="Running time, minutes and seconds"></div>' : ''}<div class="row"><input type="date" id="wdate" value="${t}" max="${t}" required aria-label="Workout date"><button class="main">Log workout</button></div></form></section></div>
  ${mine ? `<section class="card"><div class="row between head"><h2>Weekly checklist</h2><span class="stat">${doneN}/9</span></div><p class="mute">Running · Strength · Hiking conditioning</p>${[0, 1, 2, 3, 4, 5, 6].map(d => d === 0 || d === 3 ? `<div class="plan"><span style="width:22px"></span><b>${d ? 'Thu' : 'Mon'}</b><div><b>Rest day</b><small>Fasting and full rest</small></div></div>` : ps.filter(x => x.d === d).map(x => planRow(x, t)).join('')).join('')}<label class="plan"><input type="checkbox" class="tick" id="rest" data-rest="1" ${rest ? 'checked' : ''}><b>Mon · Thu</b><div><b>Rest and recovery done</b></div></label><div class="row"><button id="resetwk" data-reset="1">${state.armed === 'reset' ? 'Sure? Tap again' : 'Reset checklist'}</button></div><p class="mute">Build distance gradually: don’t force 5K on Saturday plus 7–10K on Sunday every week. Stop running if you get pain in one spot or pain that changes how you walk.</p></section>
  <div class="grid"><section class="card"><h2>Weekly targets</h2>${targets.map(([nm, a, b]) => `<div class="row between"><span>${nm}</span><b>${a}/${b}</b></div><div class="bar"><i style="width:${a / b * 100}%"></i></div>`).join('')}<p class="mute">Wednesday treadmill is conditioning, not an extra run.</p></section>
  <section class="card"><h2>January focus</h2>${FOCUS.map(([a, b, nm, i]) => `<div class="plan ${jan && day >= a && day <= b ? 'now' : ''}"><div><b>${nm}${jan && day >= a && day <= b ? ' · now' : ''}</b><small>${a}–${b} Jan · ${i}</small></div></div>`).join('')}</section></div>
  <section class="card"><h2>Classes to mix in</h2>${CLASSES.map(([nm, i]) => `<div class="plan"><div><b>${nm}</b><small>${i}</small></div></div>`).join('')}<p class="mute">A class should replace a conditioning or accessory gym session, not stack on top.</p></section>` : `<section class="card"><div class="row between head"><h2>Suggested schedule</h2><button id="shuffle" data-shuffle="1">Shuffle</button></div>
  <p class="mute">Goal</p>${chips('wgoal', Object.keys(POOL), s.goal)}<p class="mute">Level</p>${chips('wlevel', ['Beginner', 'Intermediate'], s.level)}<p class="mute">Days per week and session length</p>${chips('wdays', [2, 3, 4, 5], s.days, v => v + ' days')}${chips('wlen', [20, 30, 45, 60], s.mins, v => v + ' min')}<div style="margin-top:14px">${plan}</div><p class="mute">A general guide. Warm up first, stop if something hurts, and check with a doctor if you have a health condition.</p></section>`}
  <section class="card"><h2>Recent workouts</h2>${hist.map(w => `<div class="row between"><span class="mute">${fmt(asDate(w.date), { day: 'numeric', month: 'short' })}</span><b>${esc(w.type)} · ${w.km ? +w.km + ' km · ' : ''}${+w.mins} min${pace(w) ? ' · ' + pace(w) : ''}</b><button data-unwo="${w.id}" data-d="${w.date}" aria-label="Delete">✕</button></div>`).join('') || '<p class="mute">No workouts logged yet.</p>'}</section>`;
}
