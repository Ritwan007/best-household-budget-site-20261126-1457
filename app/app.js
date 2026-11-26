// HearthLedger boot: reads the hash route, renders the section, and wires
// every control on the page. All state lives in store.js; this file only
// connects the rendered HTML back to it.
import {
  loadBooks,
  resetBooks,
  addTransaction,
  deleteTransaction,
  setBudget,
  addToGoal,
} from './store.js';
import {
  renderDashboard,
  renderTransactions,
  renderBudget,
  renderGoals,
  renderReports,
} from './views.js';

const main = document.querySelector('#main');
const navLinks = Array.from(document.querySelectorAll('.site-nav a'));
let books = loadBooks();
let filter = { kind: 'all', category: 'all', search: '' };

function currentRoute() {
  const hash = window.location.hash || '#/dashboard';
  const route = hash.replace(/^#\//, '').split('/')[0];
  return ['dashboard', 'transactions', 'budget', 'goals', 'reports'].includes(route) ? route : 'dashboard';
}

function render() {
  const route = currentRoute();
  navLinks.forEach((a) => {
    const active = a.dataset.route === route;
    a.classList.toggle('active', active);
    if (active) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  if (route === 'transactions') main.innerHTML = renderTransactions(books, filter);
  else if (route === 'budget') main.innerHTML = renderBudget(books);
  else if (route === 'goals') main.innerHTML = renderGoals(books);
  else if (route === 'reports') main.innerHTML = renderReports(books);
  else main.innerHTML = renderDashboard(books);
}

function rerender(keepScroll = false) {
  const y = window.scrollY;
  render();
  if (keepScroll) window.scrollTo(0, y);
}

main.addEventListener('submit', (event) => {
  const form = event.target;
  const kind = form.dataset.form;
  if (!kind) return;
  event.preventDefault();
  const data = new FormData(form);
  if (kind === 'add-transaction') {
    addTransaction(books, {
      kind: data.get('kind'),
      date: data.get('date'),
      category: data.get('category'),
      amount: data.get('amount'),
      note: data.get('note'),
    });
    filter = { kind: 'all', category: 'all', search: '' };
    window.location.hash = '#/transactions';
    rerender();
  } else if (kind === 'filter') {
    filter = {
      kind: data.get('kind') || 'all',
      category: data.get('category') || 'all',
      search: (data.get('search') || '').trim(),
    };
    rerender(true);
  } else if (kind === 'set-budget') {
    setBudget(books, form.dataset.category, data.get('limit'));
    rerender(true);
  } else if (kind === 'add-to-goal') {
    addToGoal(books, form.dataset.goal, data.get('amount'));
    rerender(true);
  } else if (kind === 'reset-books') {
    books = resetBooks();
    rerender();
  }
});

main.addEventListener('click', (event) => {
  const button = event.target.closest('[data-delete]');
  if (!button) return;
  deleteTransaction(books, button.dataset.delete);
  rerender(true);
});

window.addEventListener('hashchange', render);

render();
