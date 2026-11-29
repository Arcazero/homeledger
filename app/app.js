// HomeLedger app: hash router, one delegated listener per event kind, chart drawing.
// Every control on every page works against the state in store.js, saved to
// localStorage after each change.

import {
  PALETTE, fmt, monthLabel, readState, restoreDemo, spendPerCategory, writeState,
} from './store.js';
import { barChart, ringChart } from './draw.js';
import {
  billsPage, budgetsPage, goalsPage, homePage, reportsPage, settingsPage, transactionsPage,
} from './pages.js';

let state = readState();
const app = document.getElementById('app');
const monthTag = document.getElementById('month-tag');
let notice = '';
let txFilter = { q: '', cat: '' };
let lastPage = null;

function newId(prefix) {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
}

function currentPage() {
  const hash = location.hash.replace(/^#\/?/, '');
  return hash.split('/')[0] || '';
}

function paintCharts(page) {
  const spent = spendPerCategory(state, state.month);
  const sorted = Object.entries(spent)
    .sort((a, b) => b[1] - a[1])
    .map(([label, value]) => ({ label, value, color: PALETTE[label] }));
  if (page === '') {
    const bars = document.getElementById('graph-bars');
    if (bars) barChart(bars, sorted.slice(0, 6));
  }
  if (page === 'reports') {
    const weeks = document.getElementById('graph-weeks');
    if (weeks) {
      const ranges = [
        ['Nov 1–7', '2026-11-01', '2026-11-07'],
        ['Nov 8–14', '2026-11-08', '2026-11-14'],
        ['Nov 15–21', '2026-11-15', '2026-11-21'],
        ['Nov 22–26', '2026-11-22', '2026-11-26'],
      ];
      barChart(weeks, ranges.map(([label, from, to]) => ({
        label,
        value: state.entries
          .filter((entry) => entry.amount < 0 && entry.date >= from && entry.date <= to)
          .reduce((sum, entry) => sum + Math.abs(entry.amount), 0),
        color: '#1d5c3f',
      })));
    }
    const ring = document.getElementById('graph-ring');
    if (ring) ringChart(ring, sorted, { month: 'November' });
  }
}

function render() {
  const page = currentPage();
  document.querySelectorAll('.nav a').forEach((link) => {
    link.classList.toggle('current', link.dataset.page === page);
  });
  let html = '';
  if (page === 'transactions') html = transactionsPage(state, txFilter);
  else if (page === 'budgets') html = budgetsPage(state);
  else if (page === 'bills') html = billsPage(state);
  else if (page === 'goals') html = goalsPage(state);
  else if (page === 'reports') html = reportsPage(state);
  else if (page === 'settings') html = settingsPage(state);
  else html = homePage(state);
  app.innerHTML = (notice ? '<div class="notice" role="status">' + notice + '</div>' : '') + html;
  notice = '';
  monthTag.textContent = monthLabel(state.month);
  paintCharts(page);
  // Only jump back to the top when the section itself changes. Typing in the
  // search box, picking a category or changing a budget limit re-renders the
  // same page, and scrolling to the top on every keystroke threw the reader
  // out of the list they were looking at.
  if (page !== lastPage) window.scrollTo(0, 0);
  lastPage = page;
}

function readForm(form) {
  const values = {};
  new FormData(form).forEach((value, key) => { values[key] = String(value).trim(); });
  return values;
}

app.addEventListener('submit', (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  const kind = form.dataset.form;
  if (!kind) return;
  event.preventDefault();
  const f = readForm(form);

  if (kind === 'add-entry') {
    const amount = Math.abs(parseFloat(f.amount));
    if (!f.what || !Number.isFinite(amount) || amount <= 0) return;
    state.entries.push({
      id: newId('x'),
      date: f.date || '2026-11-26',
      what: f.what,
      cat: PALETTE[f.cat] ? f.cat : 'Other',
      amount: f.kind === 'in' ? amount : -amount,
    });
    notice = 'Added “' + f.what + '” (' + fmt(f.kind === 'in' ? amount : -amount) + ').';
  } else if (kind === 'add-bill') {
    const amount = parseFloat(f.amount);
    if (!f.name || !Number.isFinite(amount) || amount <= 0) return;
    state.dues.push({
      id: newId('d'), name: f.name, amount, due: f.due || '2026-11-30', paid: false, note: f.note || '',
    });
    notice = 'Bill “' + f.name + '” added, due ' + (f.due || '2026-11-30') + '.';
  } else if (kind === 'add-goal') {
    const target = parseFloat(f.target);
    const saved = parseFloat(f.saved || '0') || 0;
    if (!f.name || !Number.isFinite(target) || target <= 0) return;
    state.aims.push({
      id: newId('a'), name: f.name, target, saved: Math.min(saved, target), note: f.note || '',
    });
    notice = 'Goal “' + f.name + '” added.';
  } else if (kind === 'add-saving') {
    const amount = parseFloat(f.amount);
    const goal = state.aims.find((g) => g.id === form.dataset.id);
    if (!goal || !Number.isFinite(amount) || amount <= 0) return;
    goal.saved = Math.min(goal.target, goal.saved + amount);
    notice = fmt(amount) + ' added to “' + goal.name + '” — ' + fmt(goal.saved) + ' of ' + fmt(goal.target) + ' saved.';
  } else if (kind === 'household') {
    const plan = parseFloat(f.plan);
    if (!f.family || !Number.isFinite(plan) || plan < 0) return;
    state.family = f.family;
    state.who = f.who || state.who;
    state.plan = plan;
    notice = 'Settings saved for ' + f.family + '.';
  }
  writeState(state);
  render();
});

app.addEventListener('click', (event) => {
  const button = event.target.closest('[data-do]');
  if (!button) return;
  const action = button.dataset.do;
  const id = button.dataset.id;

  if (action === 'remove-entry') {
    const entry = state.entries.find((e) => e.id === id);
    state.entries = state.entries.filter((e) => e.id !== id);
    if (entry) notice = 'Deleted “' + entry.what + '”.';
  } else if (action === 'pay' || action === 'unpay') {
    const bill = state.dues.find((b) => b.id === id);
    if (bill) {
      bill.paid = action === 'pay';
      notice = bill.paid ? '“' + bill.name + '” marked paid.' : '“' + bill.name + '” marked unpaid.';
    }
  } else if (action === 'export') {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'homeledger-november-2026.json';
    link.click();
    URL.revokeObjectURL(link.href);
    notice = 'Exported a JSON copy of the household’s figures.';
    writeState(state);
    render();
    return;
  } else if (action === 'reset') {
    if (!window.confirm('Reset to the demo household? Your changes will be cleared.')) return;
    state = restoreDemo();
    txFilter = { q: '', cat: '' };
    notice = 'Reset to the demo household’s November figures.';
  } else {
    return;
  }
  writeState(state);
  render();
});

app.addEventListener('input', (event) => {
  const el = event.target;
  if (el.id === 'find-tx') {
    txFilter.q = el.value;
    const picker = document.getElementById('pick-cat');
    if (picker) txFilter.cat = picker.value;
    render();
    const search = document.getElementById('find-tx');
    if (search) {
      search.focus();
      search.setSelectionRange(search.value.length, search.value.length);
    }
  }
});

app.addEventListener('change', (event) => {
  const el = event.target;
  if (el.id === 'pick-cat') {
    txFilter.cat = el.value;
    const search = document.getElementById('find-tx');
    if (search) txFilter.q = search.value;
    render();
    return;
  }
  if (el.dataset.capCat) {
    const cap = state.caps.find((c) => c.cat === el.dataset.capCat);
    const value = parseFloat(el.value);
    if (cap && Number.isFinite(value) && value >= 0) {
      cap.cap = value;
      writeState(state);
      notice = el.dataset.capCat + ' budget set to ' + fmt(value) + ' a month.';
      render();
    }
  }
});

window.addEventListener('hashchange', render);
render();
