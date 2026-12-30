import { chips, field, numfield, pick, rm, stars, title } from '../components/ui.js';
import { SHOW_ST } from '../core/constants.js';
import { items, state } from '../core/store.js';

export function WatchlistPage() {
  const l = items('movies');
  const type = x => x.type || 'Film';
  const shownList = l.filter(x => state.filter.movies === 'All' || type(x) === state.filter.movies);
  const done = l.filter(x => x.status === 'Selesai').length;

  return `${title('Watchlist', `${done} watched`)}
  <div class="tiles">${['Film', 'Series', 'Anime'].map(k => `<div class="card"><div class="pct">${l.filter(x => type(x) === k && x.status === 'Selesai').length}</div><p class="mute">${k} finished</p></div>`).join('')}</div>
  <section class="card"><h2>Add a title</h2><form class="row" data-add="movies" data-keep><select id="movies-type" aria-label="Type" style="width:110px;flex:none"><option>Film</option><option>Series</option><option>Anime</option></select><input id="movies-title" placeholder="Title" required maxlength="120" aria-label="Title"><button class="main">Add</button></form>${chips('fshow', ['All', 'Film', 'Series', 'Anime'], state.filter.movies)}</section>
  <div class="grid3">${shownList.map(x => `<section class="card"><div class="row head">${field('movies', x, 'title', 'Title')}${rm('movies', x)}</div><div class="fields">${pick('movies', { ...x, type: type(x) }, 'type', [['Film', 'Film'], ['Series', 'Series'], ['Anime', 'Anime']], 'Type')}${pick('movies', x, 'status', SHOW_ST, 'Status')}${stars('movies', x)}</div>${type(x) !== 'Film' ? `<div class="fields"><label class="mute">Episodes watched${numfield('movies', x, 'ep')}</label><label class="mute">Total episodes${numfield('movies', x, 'eps')}</label></div><div class="bar"><i style="width:${x.eps ? Math.min(100, (x.ep || 0) / x.eps * 100) : 0}%"></i></div><button id="ep${x.id}" data-ep="${x.id}">+1 episode</button>` : ''}<div class="row">${field('movies', x, 'note', 'Notes or review')}</div></section>`).join('') || '<p class="mute">Nothing here yet.</p>'}</div>`;
}
