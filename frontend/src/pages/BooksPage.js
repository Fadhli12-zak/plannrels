import { chips, field, numfield, pick, ring, rm, stars, title } from '../components/ui.js';
import { BOOK_ST } from '../core/constants.js';
import { get, items, state } from '../core/store.js';

export function BooksPage() {
  const l = items('books');
  const done = l.filter(x => x.status === 'Selesai').length;
  const goal = get('bookgoal').n || 0;
  const shownList = l.filter(x => state.filter.books === 'All' || x.status === state.filter.books);

  return `${title('Books', `${done}${goal ? '/' + goal : ''} read`)}
  <div class="grid"><section class="card"><h2>Reading goal</h2><div class="row">${ring(goal ? done / goal * 100 : 0, done, 'xl')}<div style="flex:1"><label class="mute" for="bookgoal">Books to finish in 2027</label><input id="bookgoal" inputmode="numeric" value="${goal || ''}" placeholder="e.g. 12"></div></div></section>
  <section class="card"><h2>Add a book</h2><form class="row" data-add="books" data-keep><input id="books-title" placeholder="Book title" required maxlength="120" aria-label="Title"><button class="main">Add</button></form>${chips('fbook', ['All', ...BOOK_ST.map(a => a[0])], state.filter.books, v => BOOK_ST.find(a => a[0] === v)?.[1] || v)}</section></div>
  <div class="grid3">${shownList.map(x => {
    const pc = x.total ? Math.min(100, Math.round((x.page || 0) / x.total * 100)) : 0;
    return `<section class="card"><div class="row head">${field('books', x, 'title', 'Title')}${rm('books', x)}</div><div class="row">${field('books', x, 'author', 'Author')}</div><div class="fields">${pick('books', x, 'status', BOOK_ST, 'Status')}${stars('books', x)}<label class="mute">Current page${numfield('books', x, 'page')}</label><label class="mute">Total pages${numfield('books', x, 'total')}</label></div><div class="bar"><i style="width:${pc}%"></i></div><b class="pct">${pc}%</b><div class="row">${field('books', x, 'note', 'Notes or favourite takeaway')}</div></section>`;
  }).join('') || '<p class="mute">No books here yet.</p>'}</div>`;
}
