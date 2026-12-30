import { pick, title } from '../components/ui.js';
import { CATS, MONTHS } from '../core/constants.js';
import { get, items, state } from '../core/store.js';
import { esc, iso, rp } from '../core/utils.js';

export function MoneyPage() {
  const m = get('money');
  const goal = m.goal || 0;
  const saved = m.saved || 0;
  const pc = goal ? Math.min(100, Math.floor(saved / goal * 100)) : 0;
  const tx = items('tx-' + state.ym);
  const sum = t => tx.filter(x => x.type === t).reduce((a, x) => a + x.amt, 0);
  const inc = sum('in');
  const out = sum('out');
  const now = iso(new Date());
  const num = (k, v, l) =>
    `<label for="y-${k}" class="mute">${l} (Rp)</label><input id="y-${k}" data-money="${k}" inputmode="numeric" value="${v ? v.toLocaleString('id-ID') : ''}" placeholder="0">`;

  const byCat = Object.entries(
    tx.filter(x => x.type === 'out').reduce((a, x) => ((a[x.cat || 'Other'] = (a[x.cat || 'Other'] || 0) + x.amt), a), {})
  ).sort((a, b) => b[1] - a[1]);

  return `${title('Money')}<section class="card"><div class="row between head"><button id="mprev" data-ym="-1" aria-label="Previous month">‹</button><h2>${MONTHS[+state.ym.slice(5) - 1]} ${state.ym.slice(0, 4)}</h2><button id="mnext" data-ym="1" aria-label="Next month">›</button></div><div class="stats"><div><p class="mute">Income</p><b class="in">${rp(inc)}</b></div><div><p class="mute">Expenses</p><b class="out">${rp(out)}</b></div><div><p class="mute">Left</p><b>${rp(inc - out)}</b></div></div></section>
  <section class="card"><h2>Add a transaction</h2><form id="addtx" data-keep><div class="fields"><select id="tx-type" aria-label="Type"><option value="out">Expense</option><option value="in">Income</option></select><select id="tx-cat" aria-label="Category">${CATS.out.map(c => `<option>${esc(c)}</option>`).join('')}</select><input id="tx-amt" inputmode="numeric" placeholder="Amount (Rp)" required aria-label="Amount"><input id="tx-note" placeholder="Description (optional)" maxlength="80" aria-label="Description"><input type="date" id="tx-date" value="${state.ym === now.slice(0, 7) ? now : state.ym + '-01'}" required aria-label="Date"></div><div class="row"><button class="main">Save</button></div></form></section>
  <section class="card"><h2>Spending by category</h2>${byCat.map(([c, v]) => `<div class="row between"><span>${esc(c)}</span><b>${rp(v)} · ${Math.round(v / out * 100)}%</b></div><div class="bar"><i style="width:${v / out * 100}%"></i></div>`).join('') || '<p class="mute">No expenses yet.</p>'}</section>
  <section class="card"><h2>This month</h2>${tx.sort((a, b) => b.date.localeCompare(a.date)).map(x => `<div class="row"><small class="day">${+x.date.slice(8)}/${+x.date.slice(5, 7)}</small><input id="note-${x.id}" data-list="tx-${state.ym}" data-id="${x.id}" data-f="note" value="${esc(x.note)}" aria-label="Description"><input id="amt-${x.id}" class="amt ${x.type}" data-list="tx-${state.ym}" data-id="${x.id}" data-f="amt" data-num inputmode="numeric" value="${x.amt.toLocaleString('id-ID')}" aria-label="${x.type === 'in' ? 'Income' : 'Expense'}"><button data-rm="tx-${state.ym}" data-id="${x.id}" aria-label="Delete">✕</button></div><div class="row"><span class="day"></span>${pick('tx-' + state.ym, { ...x, cat: x.cat || 'Other' }, 'cat', CATS[x.type].map(c => [c, esc(c)]), 'Category')}</div>`).join('') || '<p class="mute">No transactions yet.</p>'}</section>
  <section class="card jarbox"><h2>Savings jar</h2><div class="jar" role="img" aria-label="Jar ${pc}% full"><i style="height:${pc}%"></i></div><div class="pct">${pc}%</div><p><b>${rp(saved)}</b> of ${goal ? rp(goal) : 'no target yet'}</p>${num('goal', goal, 'Savings target')}${num('saved', saved, 'Saved so far')}<form id="save" data-keep><div class="row"><input id="amt" inputmode="numeric" placeholder="Amount (Rp)" required aria-label="Amount to add or take"><button class="main" value="1">Add</button><button value="-1">Take</button></div></form></section>`;
}
