// The household's books: loads the seed on first visit, keeps every change
// in this browser's local storage, and answers the sums every view needs.
import { SEED, MONTH } from './data.js';

const KEY = 'hearthledger-books-v1';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function loadBooks() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && parsed.budgets && Array.isArray(parsed.goals)) return parsed;
    }
  } catch {
    // A browser that blocks storage still gets the seed, in memory only.
  }
  return clone(SEED);
}

export function saveBooks(books) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(books));
  } catch {
    // Storage blocked: the books still work for this visit.
  }
}

export function resetBooks() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
  return clone(SEED);
}

export function formatRupiah(amount) {
  const n = Math.round(Number(amount) || 0);
  return 'Rp ' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatDate(iso) {
  const parts = String(iso).split('-');
  if (parts.length !== 3) return String(iso);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return Number(parts[2]) + ' ' + months[Number(parts[1]) - 1] + ' ' + parts[0];
}

export function monthTransactions(books, month = MONTH) {
  return books.transactions.filter((t) => String(t.date).startsWith(month));
}

export function totalIncome(books, month = MONTH) {
  return monthTransactions(books, month)
    .filter((t) => t.kind === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function totalSpending(books, month = MONTH) {
  return monthTransactions(books, month)
    .filter((t) => t.kind === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function spendingByCategory(books, month = MONTH) {
  const sums = {};
  for (const t of monthTransactions(books, month)) {
    if (t.kind !== 'expense') continue;
    sums[t.category] = (sums[t.category] || 0) + t.amount;
  }
  return sums;
}

export function totalBudget(books) {
  return Object.values(books.budgets).reduce((sum, v) => sum + v, 0);
}

export function addTransaction(books, entry) {
  const id = 't' + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);
  const tx = {
    id,
    date: entry.date,
    kind: entry.kind,
    category: entry.kind === 'income' ? 'income' : entry.category,
    note: entry.note.trim(),
    amount: Math.round(Number(entry.amount)),
  };
  books.transactions.push(tx);
  books.transactions.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  saveBooks(books);
  return tx;
}

export function deleteTransaction(books, id) {
  books.transactions = books.transactions.filter((t) => t.id !== id);
  saveBooks(books);
}

export function setBudget(books, category, limit) {
  books.budgets[category] = Math.max(0, Math.round(Number(limit) || 0));
  saveBooks(books);
}

export function addToGoal(books, goalId, amount) {
  const goal = books.goals.find((g) => g.id === goalId);
  if (!goal) return null;
  goal.saved = Math.min(goal.target, goal.saved + Math.round(Number(amount) || 0));
  saveBooks(books);
  return goal;
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
