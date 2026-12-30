import { title } from '../components/ui.js';
import { MONTHS, RESETQ } from '../core/constants.js';
import { get, resetList, rkey, state } from '../core/store.js';
import { esc } from '../core/utils.js';

export function MonthlyResetPage() {
  const d = get(rkey());
  const list = resetList();
  const done = list.filter(x => d.done?.[x.id]).length;

  return `${title('Monthly reset', `${done}/${list.length} reset`)}
  <section class="card"><label class="mute" for="rmonth">Month</label><select id="rmonth">${MONTHS.map((m, i) => `<option value="${i}" ${i === state.rm ? 'selected' : ''}>${m} 2027${get('reset-2027-' + String(i + 1).padStart(2, '0')).high ? ' ✓' : ''}</option>`).join('')}</select></section>
  <div class="grid">${RESETQ.map(([k, l]) => `<section class="card"><h2>${l}</h2><textarea id="rs-${k}-${state.rm}" data-reflect="${k}" rows="4" style="margin-top:10px" aria-label="${l}" placeholder="Write here…">${esc(d[k])}</textarea></section>`).join('')}</div>
  <section class="card"><h2>Monthly reset routine</h2>${list.map(x => `<div class="row"><input type="checkbox" class="tick" id="rc-${x.id}" data-rdone="${x.id}" ${d.done?.[x.id] ? 'checked' : ''} aria-label="Done"><input id="rt-${x.id}" data-rtitle="${x.id}" class="${d.done?.[x.id] ? 'done' : ''}" value="${esc(x.title)}" maxlength="120" aria-label="Task"><button data-rdel="${x.id}" aria-label="Delete task">✕</button></div>`).join('')}<form class="row" id="addreset" data-keep><input id="newreset" placeholder="Add a task" required maxlength="120" aria-label="New task"><button class="main">Add</button></form></section>`;
}
