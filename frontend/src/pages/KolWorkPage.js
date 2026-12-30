import { field, numfield, rm, title } from '../components/ui.js';
import { items, kolOpen } from '../core/store.js';
import { asDate, esc, iso } from '../core/utils.js';

export function KolWorkPage() {
  const l = items('kol').sort((a, b) => kolOpen(b) - kolOpen(a) || (a.date || '9').localeCompare(b.date || '9'));
  const open = l.filter(kolOpen);
  const t = iso(new Date());

  return `${title('KOL progress', open.length + ' active')}
  <div class="tiles"><div class="card"><div class="pct">${l.reduce((a, x) => a + (x.qty || 0), 0)}</div><p class="mute">KOLs handled</p></div><div class="card"><div class="pct">${l.reduce((a, x) => a + (x.done || 0), 0)}</div><p class="mute">KOLs done</p></div><div class="card"><div class="pct">${l.length - open.length}</div><p class="mute">projects finished</p></div></div>
  <section class="card"><h2>New project</h2><form data-add="kol" data-keep><div class="fields"><input id="kol-title" placeholder="Brand" required maxlength="80" aria-label="Brand"><input id="kol-qty" inputmode="numeric" placeholder="Number of KOLs" required aria-label="Number of KOLs"><label class="mute">Finish date<input type="date" id="kol-date" required></label></div><div class="row"><button class="main">Add project</button></div></form></section>
  <div class="grid3">${l.map(x => {
    const pc = x.qty ? Math.min(100, Math.round((x.done || 0) / x.qty * 100)) : 0;
    const left = x.date ? Math.round((asDate(x.date) - asDate(t)) / 864e5) : null;
    return `<section class="card"><div class="row head">${field('kol', x, 'title', 'Brand')}${rm('kol', x)}</div><p class="mute"><b>${!kolOpen(x) ? '✓ Finished' : left === null ? 'No date' : left < 0 ? -left + ' days late' : left === 0 ? 'Due today' : left + ' days left'}</b></p><div class="fields"><label class="mute">Total KOL${numfield('kol', x, 'qty')}</label><label class="mute">KOL done${numfield('kol', x, 'done')}</label><label class="mute">Finish date<input type="date" id="date-${x.id}" data-list="kol" data-id="${x.id}" data-f="date" value="${esc(x.date)}"></label></div><div class="bar"><i style="width:${pc}%"></i></div><div class="row between head"><b class="pct">${pc}%</b><button id="k${x.id}" data-kplus="${x.id}">+1 KOL done</button></div><div class="row">${field('kol', x, 'note', 'Notes (fee, PIC, brief)')}</div></section>`;
  }).join('') || '<p class="mute">No projects yet.</p>'}</div>`;
}
