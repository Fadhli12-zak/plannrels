import { chips, title } from '../components/ui.js';
import { CATS, MONTHS } from '../core/constants.js';
import { docs, get, items, state } from '../core/store.js';
import { asDate, esc, fmt, iso, rp } from '../core/utils.js';

const monthLabel = ym => `${MONTHS[+ym.slice(5) - 1]} ${ym.slice(0, 4)}`;

function allTransactions() {
  return Object.keys(docs)
    .filter(k => k.startsWith('tx-'))
    .flatMap(k => (docs[k]?.items || []).map(x => ({ ...x, _doc: k })))
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

function categoryBreakdown(list, outTotal) {
  const byCat = Object.entries(
    list
      .filter(x => x.type === 'out')
      .reduce((a, x) => ((a[x.cat || 'Other'] = (a[x.cat || 'Other'] || 0) + x.amt), a), {})
  ).sort((a, b) => b[1] - a[1]);

  return byCat.length
    ? byCat
        .map(
          ([c, v]) =>
            `<div class="row between"><span>${esc(c)}</span><b>${rp(v)} · ${outTotal ? Math.round((v / outTotal) * 100) : 0}%</b></div><div class="bar"><i style="width:${outTotal ? (v / outTotal) * 100 : 0}%"></i></div>`
        )
        .join('')
    : '<p class="mute">No expenses yet.</p>';
}

const renderTxEditForm = (x, docKey) => `
  <form id="edittx" class="tx-edit-card" data-doc="${docKey}" data-id="${x.id}" data-keep>
    <div class="fields" style="margin-top:0">
      <select id="etx-type" aria-label="Type">
        <option value="out" ${x.type === 'out' ? 'selected' : ''}>Expense</option>
        <option value="in" ${x.type === 'in' ? 'selected' : ''}>Income</option>
      </select>
      <select id="etx-cat" aria-label="Category">${CATS[x.type].map(c => `<option ${c === (x.cat || 'Other') ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
      <input id="etx-amt" inputmode="numeric" value="${x.amt.toLocaleString('id-ID')}" placeholder="Amount (Rp)" required aria-label="Amount">
      <input id="etx-note" value="${esc(x.note)}" placeholder="Description" maxlength="80" aria-label="Description">
      <input type="date" id="etx-date" value="${esc(x.date)}" required aria-label="Date">
    </div>
    <div class="row">
      <button type="submit" class="main">Save</button>
      <button type="button" data-txcancel="1">Cancel</button>
    </div>
  </form>`;

function TransactionHistoryPage() {
  const all = allTransactions();
  const typeFilter = state.txTypeFilter || 'all';
  const matchesType = x => typeFilter === 'all' || x.type === typeFilter;

  // All available months (newest -> oldest) for per-month pagination
  const monthSet = new Set(all.map(x => (x.date || '').slice(0, 7)).filter(Boolean));
  if (!monthSet.size) monthSet.add(state.ym);
  const months = [...monthSet].sort((a, b) => b.localeCompare(a));

  const isRange = state.txMode === 'range';
  let pageIndex = Math.max(0, Math.min(state.txPage || 0, months.length - 1));
  const activeMonth = months[pageIndex];

  const scopedAll = isRange
    ? all.filter(x => {
        const d = x.date || '';
        return (!state.txFrom || d >= state.txFrom) && (!state.txTo || d <= state.txTo);
      })
    : all;

  // Stats & category breakdown reflect ALL data when "All" is selected (or the custom range)
  const summaryFiltered = scopedAll.filter(matchesType);
  const sum = (arr, t) => arr.filter(x => x.type === t).reduce((a, x) => a + x.amt, 0);
  const inc = sum(summaryFiltered, 'in');
  const out = sum(summaryFiltered, 'out');
  const outAll = sum(scopedAll, 'out');

  // Table rows paginate per month in "All" mode, or show all matching rows in "Custom date range"
  const tableRows = isRange
    ? summaryFiltered
    : all.filter(x => (x.date || '').slice(0, 7) === activeMonth).filter(matchesType);

  const subtitle = isRange
    ? `${state.txFrom || 'Start'} → ${state.txTo || 'Now'}`
    : 'All time';

  return `${title('Transaction history', `${summaryFiltered.length} items`)}
  <div class="row head" style="margin-top:-6px">
    <button type="button" id="tx-back" data-moneyview="overview">← Back to Money</button>
  </div>

  <section class="card">
    <div class="row between head">
      <h2>Filter &amp; date range</h2>
      <span class="mute"><b>${esc(subtitle)}</b></span>
    </div>
    ${chips('txmode', ['all', 'range'], state.txMode || 'all', v => (v === 'all' ? 'All' : 'Custom date range'))}
    ${
      isRange
        ? `<div class="fields" style="margin-top:12px">
            <label class="mute">From date<input type="date" id="tx-from" value="${esc(state.txFrom || '')}"></label>
            <label class="mute">To date<input type="date" id="tx-to" value="${esc(state.txTo || '')}"></label>
          </div>`
        : ''
    }
    ${chips('txtypefilter', ['all', 'out', 'in'], typeFilter, v =>
      v === 'all' ? 'All types' : v === 'out' ? 'Expense' : 'Income'
    )}
    <div class="stats">
      <div><p class="mute">Income</p><b class="in">${rp(inc)}</b></div>
      <div><p class="mute">Expenses</p><b class="out">${rp(out)}</b></div>
      <div><p class="mute">Net</p><b>${rp(inc - out)}</b></div>
      <div><p class="mute">Transactions</p><b>${summaryFiltered.length}</b></div>
    </div>
  </section>

  <section class="card">
    <h2>Spending by category</h2>
    ${categoryBreakdown(scopedAll, outAll)}
  </section>

  <section class="card">
    <div class="row between head">
      <h2>${isRange ? 'Filtered transactions' : monthLabel(activeMonth)}</h2>
      <span class="mute">${tableRows.length} ${tableRows.length === 1 ? 'transaction' : 'transactions'}</span>
    </div>
    ${
      tableRows.length
        ? `<div class="tx-wrap">
            <table class="tx-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th class="r">Amount</th>
                  <th class="r">Action</th>
                </tr>
              </thead>
              <tbody>
                ${tableRows
                  .map(x =>
                    state.editingTxId === x.id
                      ? `<tr><td colspan="6" style="padding:6px 0">${renderTxEditForm(x, x._doc)}</td></tr>`
                      : `<tr>
                          <td style="white-space:nowrap">${x.date ? fmt(asDate(x.date), { day: 'numeric', month: 'short', year: 'numeric' }) : '–'}</td>
                          <td>${esc(x.note || '–')}</td>
                          <td><span class="tx-pill">${esc(x.cat || 'Other')}</span></td>
                          <td><span class="tx-pill ${x.type}">${x.type === 'in' ? 'Income' : 'Expense'}</span></td>
                          <td class="r"><b class="${x.type}">${x.type === 'in' ? '+' : '−'}${rp(x.amt)}</b></td>
                          <td class="r" style="white-space:nowrap">
                            <button type="button" data-txedit="${x.id}" style="padding:5px 10px;font-size:12px;margin-right:4px">Edit</button>
                            <button type="button" data-rm="${x._doc}" data-id="${x.id}" aria-label="Delete" style="padding:5px 10px;font-size:12px">✕</button>
                          </td>
                        </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>`
        : '<p class="mute">No transactions in this date range.</p>'
    }
    ${
      !isRange && months.length > 1
        ? `<div class="tx-pager">
            <button type="button" data-txpage="${pageIndex + 1}" ${pageIndex >= months.length - 1 ? 'disabled' : ''}>‹ Previous month</button>
            <span class="mute"><b>${monthLabel(activeMonth)}</b> · Page ${pageIndex + 1} of ${months.length}</span>
            <button type="button" data-txpage="${pageIndex - 1}" ${pageIndex <= 0 ? 'disabled' : ''}>Next month ›</button>
          </div>`
        : ''
    }
  </section>`;
}

export function MoneyPage() {
  if (state.moneyView === 'history') {
    return TransactionHistoryPage();
  }

  const m = get('money');
  const goal = m.goal || 0;
  const saved = m.saved || 0;
  const pc = goal ? Math.min(100, Math.floor((saved / goal) * 100)) : 0;
  const tx = items('tx-' + state.ym);
  const sum = t => tx.filter(x => x.type === t).reduce((a, x) => a + x.amt, 0);
  const inc = sum('in');
  const out = sum('out');
  const now = iso(new Date());
  const num = (k, v, l) =>
    `<label for="y-${k}" class="mute">${l} (Rp)</label><input id="y-${k}" data-money="${k}" inputmode="numeric" value="${v ? v.toLocaleString('id-ID') : ''}" placeholder="0">`;

  const recentTx = [...tx].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  const renderRecentRow = x => {
    const docKey = 'tx-' + state.ym;
    if (state.editingTxId === x.id) {
      return renderTxEditForm(x, docKey);
    }
    return `<div class="tx-item">
      <div class="tx-item-info">
        <b>${esc(x.note || 'No description')}</b>
        <div class="tx-item-meta">
          <span>${+x.date.slice(8)}/${+x.date.slice(5, 7)}</span>
          <span class="tx-pill">${esc(x.cat || 'Other')}</span>
        </div>
      </div>
      <div class="tx-item-right">
        <b class="${x.type}">${x.type === 'in' ? '+' : '−'}${rp(x.amt)}</b>
        <button type="button" data-txedit="${x.id}">Edit</button>
        <button type="button" data-rm="${docKey}" data-id="${x.id}" aria-label="Delete">✕</button>
      </div>
    </div>`;
  };

  return `${title('Money')}<section class="card"><div class="row between head"><button id="mprev" data-ym="-1" aria-label="Previous month">‹</button><h2>${MONTHS[+state.ym.slice(5) - 1]} ${state.ym.slice(0, 4)}</h2><button id="mnext" data-ym="1" aria-label="Next month">›</button></div><div class="stats"><div><p class="mute">Income</p><b class="in">${rp(inc)}</b></div><div><p class="mute">Expenses</p><b class="out">${rp(out)}</b></div><div><p class="mute">Left</p><b>${rp(inc - out)}</b></div></div></section>
  <section class="card"><h2>Add a transaction</h2><form id="addtx" data-keep><div class="fields"><select id="tx-type" aria-label="Type"><option value="out">Expense</option><option value="in">Income</option></select><select id="tx-cat" aria-label="Category">${CATS.out.map(c => `<option>${esc(c)}</option>`).join('')}</select><input id="tx-amt" inputmode="numeric" placeholder="Amount (Rp)" required aria-label="Amount"><input id="tx-note" placeholder="Description (optional)" maxlength="80" aria-label="Description"><input type="date" id="tx-date" value="${state.ym === now.slice(0, 7) ? now : state.ym + '-01'}" required aria-label="Date"></div><div class="row"><button class="main">Save</button></div></form></section>
  <section class="card"><h2>Spending by category</h2>${categoryBreakdown(tx, out)}</section>
  <section class="card"><div class="row between head"><h2>This month</h2><button type="button" id="see-all-tx" data-moneyview="history">See full transactions →</button></div>${recentTx.map(renderRecentRow).join('') || '<p class="mute">No transactions yet.</p>'}${tx.length > 5 ? `<p class="mute">Showing 5 latest of ${tx.length} transactions this month.</p>` : ''}</section>
  <section class="card jarbox"><h2>Savings jar</h2><div class="jar" role="img" aria-label="Jar ${pc}% full"><i style="height:${pc}%"></i></div><div class="pct">${pc}%</div><p><b>${rp(saved)}</b> of ${goal ? rp(goal) : 'no target yet'}</p>${num('goal', goal, 'Savings target')}${num('saved', saved, 'Saved so far')}<form id="save" data-keep><div class="row"><input id="amt" inputmode="numeric" placeholder="Amount (Rp)" required aria-label="Amount to add or take"><button class="main" value="1">Add</button><button value="-1">Take</button></div></form></section>`;
}
