// One render function per section. Each returns the section's HTML;
// app.js puts it on the page and wires the controls after the render.
import { CATEGORIES, MONTH_LABEL } from './data.js';
import {
  formatRupiah,
  formatDate,
  monthTransactions,
  totalIncome,
  totalSpending,
  spendingByCategory,
  totalBudget,
  escapeHtml,
} from './store.js';
import { spendingDonut, dailyBars } from './charts.js';

function categoryLabel(id) {
  if (id === 'income') return 'Income';
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.label : id;
}

function categoryTag(tx) {
  const cls = tx.kind === 'income' ? 'income' : tx.category;
  return `<span class="tag ${cls}">${escapeHtml(categoryLabel(tx.category))}</span>`;
}

function transactionRows(list) {
  if (!list.length) return `<tr><td colspan="5" class="empty">Nothing matches yet. Add a transaction above and it will show here.</td></tr>`;
  return list.map((t) => `<tr>
      <td>${formatDate(t.date)}</td>
      <td>${escapeHtml(t.note)}</td>
      <td>${categoryTag(t)}</td>
      <td class="amount ${t.kind === 'income' ? 'in' : 'out'}">${t.kind === 'income' ? '+' : '−'} ${formatRupiah(t.amount)}</td>
      <td><button type="button" class="button danger-ghost" data-delete="${t.id}">Delete</button></td>
    </tr>`).join('');
}

function addTransactionForm() {
  const options = CATEGORIES.map((c) => `<option value="${c.id}">${escapeHtml(c.label)}</option>`).join('');
  return `<section class="card" aria-labelledby="add-heading">
    <h2 id="add-heading">Add a transaction</h2>
    <form data-form="add-transaction">
      <div class="form-row">
        <div class="field">
          <label for="tx-kind">Type</label>
          <select id="tx-kind" name="kind">
            <option value="expense">Spending</option>
            <option value="income">Income</option>
          </select>
        </div>
        <div class="field">
          <label for="tx-date">Date</label>
          <input id="tx-date" name="date" type="date" value="2026-11-26" required>
        </div>
      </div>
      <div class="form-row">
        <div class="field">
          <label for="tx-category">Category</label>
          <select id="tx-category" name="category">${options}</select>
        </div>
        <div class="field">
          <label for="tx-amount">Amount (Rp)</label>
          <input id="tx-amount" name="amount" type="number" min="1" step="1" placeholder="e.g. 125000" required>
        </div>
      </div>
      <div class="field">
        <label for="tx-note">What was it?</label>
        <input id="tx-note" name="note" type="text" maxlength="80" placeholder="e.g. Weekly market — vegetables" required>
      </div>
      <button class="button" type="submit">Add to the books</button>
    </form>
  </section>`;
}

export function renderDashboard(books) {
  const income = totalIncome(books);
  const spent = totalSpending(books);
  const left = income - spent;
  const rate = income > 0 ? Math.round(((income - spent) / income) * 100) : 0;
  const byCat = spendingByCategory(books);
  const slices = CATEGORIES
    .filter((c) => byCat[c.id] > 0)
    .map((c) => ({ label: c.label, amount: byCat[c.id], color: c.color }))
    .sort((a, b) => b.amount - a.amount);
  const legend = slices.map((s) => `<li><span><span class="swatch" style="background:${s.color}"></span>${escapeHtml(s.label)}</span><span>${formatRupiah(s.amount)}</span></li>`).join('');
  const topBudgets = CATEGORIES.map((c) => {
    const used = byCat[c.id] || 0;
    const limit = books.budgets[c.id] || 0;
    const pct = limit > 0 ? Math.round((used / limit) * 100) : 0;
    return { ...c, used, limit, pct };
  }).sort((a, b) => b.pct - a.pct).slice(0, 4);
  const budgetRows = topBudgets.map((b) => `<div class="budget-row">
      <div class="row-head"><span class="name">${escapeHtml(b.label)}</span><span class="spent">${formatRupiah(b.used)} of ${formatRupiah(b.limit)}</span></div>
      <div class="bar-track"><div class="bar-fill ${b.pct > 100 ? 'over' : b.pct > 85 ? 'warn' : ''}" style="width:${Math.min(100, b.pct)}%"></div></div>
      <div class="row-foot"><span>${b.pct}% of the month's limit</span><span class="left ${b.pct > 100 ? 'over' : ''}">${b.used > b.limit ? formatRupiah(b.used - b.limit) + ' over' : formatRupiah(b.limit - b.used) + ' left'}</span></div>
    </div>`).join('');
  const recent = monthTransactions(books).slice(-6).reverse();
  return `
  <div class="page-head">
    <h1>November at a glance</h1>
    <p>The Wijaya household's money for ${MONTH_LABEL}: what came in, what went out, and what is left before the month ends.</p>
  </div>
  <div class="summary-row">
    <div class="summary-cell"><p class="label">Income</p><p class="figure positive">${formatRupiah(income)}</p><p class="sub">Salary, freelance and one sale</p></div>
    <div class="summary-cell"><p class="label">Spending</p><p class="figure">${formatRupiah(spent)}</p><p class="sub">${monthTransactions(books).filter((t) => t.kind === 'expense').length} expenses recorded</p></div>
    <div class="summary-cell"><p class="label">Left to spend</p><p class="figure ${left < 0 ? 'negative' : 'accent'}">${formatRupiah(left)}</p><p class="sub">${rate}% of income still in hand</p></div>
    <div class="summary-cell"><p class="label">Planned budget</p><p class="figure">${formatRupiah(totalBudget(books))}</p><p class="sub">Across 8 categories</p></div>
  </div>
  <div class="grid grid-main">
    <section class="card" aria-labelledby="where-heading">
      <h2 id="where-heading">Where the money went</h2>
      <div class="chart-wrap">
        ${spendingDonut(slices, spent)}
        <ul class="chart-legend">${legend}</ul>
      </div>
    </section>
    <section class="card" aria-labelledby="budget-heading">
      <h2 id="budget-heading">Closest to the limit</h2>
      ${budgetRows}
      <p style="margin-top:14px"><a href="#/budget">See the full budget →</a></p>
    </section>
  </div>
  <section class="card" aria-labelledby="recent-heading">
    <h2 id="recent-heading">Latest entries</h2>
    <div class="table-scroll"><table>
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="amount">Amount</th><th></th></tr></thead>
      <tbody>${transactionRows(recent)}</tbody>
    </table></div>
    <p style="margin-top:14px"><a href="#/transactions">All transactions →</a></p>
  </section>
  <p class="note" style="margin-top:18px"><strong>Tip:</strong> food is the biggest line this month at ${formatRupiah(byCat.food || 0)}. A weekly market list, written before shopping, is the one change that moved it last month.</p>`;
}

export function renderTransactions(books, filter) {
  let list = monthTransactions(books).slice().reverse();
  if (filter.kind !== 'all') list = list.filter((t) => t.kind === filter.kind);
  if (filter.category !== 'all') list = list.filter((t) => t.category === filter.category);
  if (filter.search) {
    const q = filter.search.toLowerCase();
    list = list.filter((t) => t.note.toLowerCase().includes(q));
  }
  const catOptions = ['<option value="all">All categories</option>'].concat(
    CATEGORIES.map((c) => `<option value="${c.id}" ${filter.category === c.id ? 'selected' : ''}>${escapeHtml(c.label)}</option>`),
  ).join('');
  const spent = list.filter((t) => t.kind === 'expense').reduce((s, t) => s + t.amount, 0);
  const earned = list.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0);
  return `
  <div class="page-head">
    <h1>Transactions</h1>
    <p>Every rupiah in and out for ${MONTH_LABEL}. Filter the list, delete a mistaken entry, or add a new one below.</p>
  </div>
  <div class="summary-row">
    <div class="summary-cell"><p class="label">Showing</p><p class="figure">${list.length} entries</p><p class="sub">of ${monthTransactions(books).length} this month</p></div>
    <div class="summary-cell"><p class="label">Income shown</p><p class="figure positive">${formatRupiah(earned)}</p><p class="sub">in this filter</p></div>
    <div class="summary-cell"><p class="label">Spending shown</p><p class="figure">${formatRupiah(spent)}</p><p class="sub">in this filter</p></div>
  </div>
  <section class="card" aria-labelledby="list-heading">
    <h2 id="list-heading">The ledger</h2>
    <form class="toolbar" data-form="filter">
      <div class="field">
        <label for="f-kind">Type</label>
        <select id="f-kind" name="kind">
          <option value="all" ${filter.kind === 'all' ? 'selected' : ''}>All</option>
          <option value="expense" ${filter.kind === 'expense' ? 'selected' : ''}>Spending</option>
          <option value="income" ${filter.kind === 'income' ? 'selected' : ''}>Income</option>
        </select>
      </div>
      <div class="field">
        <label for="f-category">Category</label>
        <select id="f-category" name="category">${catOptions}</select>
      </div>
      <div class="field">
        <label for="f-search">Search the notes</label>
        <input id="f-search" name="search" type="search" placeholder="e.g. market" value="${escapeHtml(filter.search)}">
      </div>
      <button class="button secondary" type="submit">Filter</button>
    </form>
    <div class="table-scroll"><table>
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="amount">Amount</th><th><span class="empty">Remove</span></th></tr></thead>
      <tbody>${transactionRows(list)}</tbody>
    </table></div>
  </section>
  ${addTransactionForm()}`;
}

export function renderBudget(books) {
  const byCat = spendingByCategory(books);
  const rows = CATEGORIES.map((c) => {
    const used = byCat[c.id] || 0;
    const limit = books.budgets[c.id] || 0;
    const pct = limit > 0 ? Math.round((used / limit) * 100) : 0;
    const left = limit - used;
    return `<div class="budget-row">
      <div class="row-head"><span class="name">${escapeHtml(c.label)}</span><span class="spent">${formatRupiah(used)} of ${formatRupiah(limit)}</span></div>
      <div class="bar-track"><div class="bar-fill ${pct > 100 ? 'over' : pct > 85 ? 'warn' : ''}" style="width:${Math.min(100, pct)}%"></div></div>
      <div class="row-foot"><span>${pct}% used</span><span class="left ${left < 0 ? 'over' : ''}">${left < 0 ? formatRupiah(-left) + ' over the limit' : formatRupiah(left) + ' left'}</span></div>
      <form class="goal-actions" data-form="set-budget" data-category="${c.id}">
        <label for="limit-${c.id}" class="empty">Monthly limit for ${escapeHtml(c.label)}</label>
        <input id="limit-${c.id}" name="limit" type="number" min="0" step="1000" value="${limit}" aria-label="Monthly limit for ${escapeHtml(c.label)} in rupiah">
        <button class="button secondary small" type="submit">Set limit</button>
      </form>
    </div>`;
  }).join('');
  const planned = totalBudget(books);
  const income = totalIncome(books);
  return `
  <div class="page-head">
    <h1>The monthly budget</h1>
    <p>Set a limit for each category before the month starts, then watch the bars. The plan for ${MONTH_LABEL} totals ${formatRupiah(planned)} against ${formatRupiah(income)} of income.</p>
  </div>
  <section class="card" aria-labelledby="plan-heading">
    <h2 id="plan-heading">Limits by category</h2>
    ${rows}
  </section>
  <p class="note" style="margin-top:18px"><strong>How the plan works:</strong> a bar turns gold past 85% and red over the limit. Change any limit and the dashboard updates at once.</p>`;
}

export function renderGoals(books) {
  const cards = books.goals.map((g) => {
    const pct = Math.round((g.saved / g.target) * 100);
    const remaining = g.target - g.saved;
    return `<div class="goal-row">
      <div class="row-head"><span class="name">${escapeHtml(g.name)}</span><span>${formatRupiah(g.saved)} of ${formatRupiah(g.target)}</span></div>
      <p class="due">${pct}% saved · ${formatRupiah(remaining)} to go · target ${escapeHtml(g.due)}</p>
      <div class="bar-track"><div class="bar-fill goal" style="width:${Math.min(100, pct)}%"></div></div>
      <form class="goal-actions" data-form="add-to-goal" data-goal="${g.id}">
        <label for="add-${g.id}" class="empty">Add savings to ${escapeHtml(g.name)}</label>
        <input id="add-${g.id}" name="amount" type="number" min="1000" step="1000" placeholder="Amount in Rp" aria-label="Amount to add to ${escapeHtml(g.name)}">
        <button class="button secondary small" type="submit">Add savings</button>
      </form>
    </div>`;
  }).join('');
  const totalSaved = books.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = books.goals.reduce((s, g) => s + g.target, 0);
  return `
  <div class="page-head">
    <h1>Savings goals</h1>
    <p>Three things the household is saving for, with ${formatRupiah(totalSaved)} of ${formatRupiah(totalTarget)} put aside so far.</p>
  </div>
  <section class="card" aria-labelledby="goals-heading">
    <h2 id="goals-heading">What we are saving for</h2>
    ${cards}
  </section>
  <p class="note" style="margin-top:18px"><strong>Rule of thumb:</strong> the emergency fund comes first — three months of spending, about ${formatRupiah(totalSpending(books) * 3)}, before the motorbike or the holiday gets extra.</p>`;
}

export function renderReports(books) {
  const income = totalIncome(books);
  const spent = totalSpending(books);
  const byCat = spendingByCategory(books);
  const daysInMonth = 26;
  const days = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dayTotal = monthTransactions(books)
      .filter((t) => t.kind === 'expense' && Number(t.date.slice(8, 10)) === d)
      .reduce((s, t) => s + t.amount, 0);
    days.push({ day: d, amount: dayTotal });
  }
  const biggest = CATEGORIES.map((c) => ({ label: c.label, amount: byCat[c.id] || 0 }))
    .sort((a, b) => b.amount - a.amount)[0];
  const avgDay = Math.round(spent / daysInMonth);
  const tableRows = CATEGORIES.map((c) => {
    const used = byCat[c.id] || 0;
    const limit = books.budgets[c.id] || 0;
    const share = spent > 0 ? Math.round((used / spent) * 100) : 0;
    return `<tr><td>${escapeHtml(c.label)}</td><td class="amount">${formatRupiah(used)}</td><td class="amount">${share}%</td><td class="amount">${formatRupiah(limit)}</td><td class="amount ${used > limit ? 'out' : ''}">${used > limit ? 'Over by ' + formatRupiah(used - limit) : 'Within limit'}</td></tr>`;
  }).join('');
  return `
  <div class="page-head">
    <h1>November report</h1>
    <p>The month so far, in one page: ${formatRupiah(income)} came in, ${formatRupiah(spent)} went out, and ${formatRupiah(income - spent)} is still in hand.</p>
  </div>
  <div class="summary-row">
    <div class="summary-cell"><p class="label">Biggest category</p><p class="figure">${escapeHtml(biggest.label)}</p><p class="sub">${formatRupiah(biggest.amount)} this month</p></div>
    <div class="summary-cell"><p class="label">Average day</p><p class="figure">${formatRupiah(avgDay)}</p><p class="sub">spending per day, 1–26 Nov</p></div>
    <div class="summary-cell"><p class="label">Days with spending</p><p class="figure">${days.filter((d) => d.amount > 0).length} of ${daysInMonth}</p><p class="sub">days recorded so far</p></div>
    <div class="summary-cell"><p class="label">Left to spend</p><p class="figure accent">${formatRupiah(income - spent)}</p><p class="sub">income minus spending</p></div>
  </div>
  <section class="card" aria-labelledby="daily-heading">
    <h2 id="daily-heading">Spending day by day</h2>
    ${dailyBars(days)}
    <p class="empty" style="margin-top:8px">The 1st is the tallest bar: rent day. Most other days stay under ${formatRupiah(500000)}.</p>
  </section>
  <section class="card" aria-labelledby="table-heading">
    <h2 id="table-heading">Category table</h2>
    <div class="table-scroll"><table>
      <thead><tr><th>Category</th><th class="amount">Spent</th><th class="amount">Share</th><th class="amount">Limit</th><th class="amount">Standing</th></tr></thead>
      <tbody>${tableRows}</tbody>
    </table></div>
  </section>
  <section class="card" aria-labelledby="reset-heading">
    <h2 id="reset-heading">Start over</h2>
    <p>Reset the books to the Wijaya household's November seed data. Anything you added, changed or deleted is replaced.</p>
    <form data-form="reset-books"><button class="button secondary" type="submit">Reset demo data</button></form>
  </section>`;
}
