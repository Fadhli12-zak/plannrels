import { chips, ring, title } from '../components/ui.js';
import { gmeta, gpc } from '../core/store.js';
import { esc } from '../core/utils.js';

export function GoalsPage(p) {
  const total = Math.round((gpc(0) + gpc(1) + gpc(2)) / 3);

  return `${title('Goals', total + '% total')}<section class="card"><h2>How to measure a goal</h2><p class="mute"><b>Number</b> if it can be counted: 12 books, 100 km, Rp 10.000.000 saved. <b>Steps</b> if it is a project: break it into small actions and tick them. <b>Manual</b> if you just want to judge it yourself.</p></section>
  <div class="grid3">${(p.goals || []).map((x, i) => {
    const m = gmeta(i);
    const pc = gpc(i);
    return `<section class="card"><h2>${esc(x)}</h2><div class="row">${ring(pc, pc, 'xl')}</div>${chips('gmode', [i + ':number', i + ':steps', i + ':manual'], i + ':' + m.mode, v => ({ number: 'Number', steps: 'Steps', manual: 'Manual' })[v.split(':')[1]])}
    ${m.mode === 'number'
      ? `<div class="fields"><label class="mute">Now<input id="gc${i}" data-gf="${i}" data-f="cur" inputmode="numeric" value="${m.cur ? m.cur.toLocaleString('id-ID') : ''}" placeholder="0"></label><label class="mute">Target<input id="gt${i}" data-gf="${i}" data-f="target" inputmode="numeric" value="${m.target ? m.target.toLocaleString('id-ID') : ''}" placeholder="12"></label><label class="mute">Unit<input id="gu${i}" data-gf="${i}" data-f="unit" value="${esc(m.unit)}" placeholder="books" maxlength="20"></label></div><p class="mute">${(m.cur || 0).toLocaleString('id-ID')} of ${m.target ? m.target.toLocaleString('id-ID') : '?'} ${esc(m.unit)}</p>`
      : m.mode === 'steps'
        ? `${(m.steps || []).map((st, j) => `<div class="row"><input type="checkbox" class="tick" id="st${i}-${j}" data-stdone="${i}" data-j="${j}" ${st.done ? 'checked' : ''} aria-label="Done"><span style="flex:1" class="${st.done ? 'done' : ''}">${esc(st.t)}</span><button data-stdel="${i}" data-j="${j}" aria-label="Delete step">✕</button></div>`).join('')}<form class="row" data-step="${i}" data-keep><input id="ns${i}" placeholder="Add a step" required maxlength="100" aria-label="New step"><button class="main">Add</button></form>`
        : `<div class="row"><button id="gm${i}" data-goal="${i}" data-by="-10" aria-label="Decrease">− 10%</button><button id="gp${i}" data-goal="${i}" data-by="10" aria-label="Increase">+ 10%</button></div>`
    }</section>`;
  }).join('')}</div>`;
}
