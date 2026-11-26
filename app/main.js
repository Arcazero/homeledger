// HomeLedger main: hash router, event delegation, chart drawing.
// Every control on every page works against the data in data.js, saved to localStorage.

import { CATEGORIES, load, money, reset, save, spentByCategory } from './data.js';
import { drawBars, drawDonut } from './charts.js';
import {
  viewBills,
  viewBudgets,
  viewDashboard,
  viewGoals,
  viewReports,
  viewSettings,
  viewTransactions,
} from './views.js';

let data = load();
const view = document.getElementById('view');
const monthLabel = document.getElementById('month-label');
let flash = '';
let txQuery = { q: '', cat: '' };

function uid(prefix) {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
}

function route() {
  const hash = location.hash.replace(/^#\/?/, '');
  const [name] = hash.split('/');
  return name || '';
}

function render() {
  const name = route();
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === name);
  });
  let html = '';
  if (name === 'transactions') html = viewTransactions(data, txQuery);
  else if (name === 'budgets') html = viewBudgets(data);
  else if (name === 'bills') html = viewBills(data);
  else if (name === 'goals') html = viewGoals(data);
  else if (name === 'reports') html = viewReports(data);
  else if (name === 'settings') html = viewSettings(data);
  else html = viewDashboard(data);
  view.innerHTML = (flash ? '<div class="flash" role="status">' + flash + '</div>' : '') + html;
  flash = '';
  monthLabel.textContent = 'November 2026';
  drawPageCharts(name);
  window.scrollTo(0, 0);
}

function drawPageCharts(name) {
  const spent = spentByCategory(data, data.month);
  if (name === '' || name === undefined) {
    const bars = document.getElementById('chart-bars');
    if (bars) {
      const entries = Object.entries(spent)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([label, value]) => ({ label, value, color: CATEGORIES[label] }));
      drawBars(bars, entries);
    }
  }
  if (name === 'reports') {
    const weeks = document.getElementById('chart-weeks');
    if (weeks) {
      const ranges = [
        ['Nov 1–7', '2026-11-01', '2026-11-07'],
        ['Nov 8–14', '2026-11-08', '2026-11-14'],
        ['Nov 15–21', '2026-11-15', '2026-11-21'],
        ['Nov 22–26', '2026-11-22', '2026-11-26'],
      ];
      drawBars(weeks, ranges.map(([label, from, to]) => ({
        label,
        value: data.transactions
          .filter((t) => t.amount < 0 && t.date >= from && t.date <= to)
          .reduce((s, t) => s + Math.abs(t.amount), 0),
        color: '#1d5c3f',
      })));
    }
    const donut = document.getElementById('chart-donut');
    if (donut) {
      drawDonut(donut, Object.entries(spent)
        .sort((a, b) => b[1] - a[1])
        .map(([label, value]) => ({ label, value, color: CATEGORIES[label] })), { monthLabel: 'November' });
    }
  }
}

function formData(form) {
  const out = {};
  new FormData(form).forEach((v, k) => { out[k] = String(v).trim(); });
  return out;
}

view.addEventListener('submit', (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  const kind = form.dataset.form;
  if (!kind) return;
  event.preventDefault();
  const f = formData(form);

  if (kind === 'add-tx') {
    const amount = Math.abs(parseFloat(f.amount));
    if (!f.desc || !Number.isFinite(amount) || amount <= 0) return;
    data.transactions.push({
      id: uid('t'),
      date: f.date || '2026-11-26',
      desc: f.desc,
      cat: CATEGORIES[f.cat] ? f.cat : 'Other',
      amount: f.kind === 'income' ? amount : -amount,
    });
    flash = 'Added “' + f.desc + '” (' + money(f.kind === 'income' ? amount : -amount) + ').';
  } else if (kind === 'add-bill') {
    const amount = parseFloat(f.amount);
    if (!f.name || !Number.isFinite(amount) || amount <= 0) return;
    data.bills.push({ id: uid('b'), name: f.name, amount, due: f.due || '2026-11-30', paid: false, note: f.note || '' });
    flash = 'Bill “' + f.name + '” added, due ' + (f.due || '2026-11-30') + '.';
  } else if (kind === 'add-goal') {
    const target = parseFloat(f.target);
    const saved = parseFloat(f.saved || '0') || 0;
    if (!f.name || !Number.isFinite(target) || target <= 0) return;
    data.goals.push({ id: uid('g'), name: f.name, target, saved: Math.min(saved, target), note: f.note || '' });
    flash = 'Goal “' + f.name + '” added.';
  } else if (kind === 'add-saving') {
    const amount = parseFloat(f.amount);
    const goal = data.goals.find((g) => g.id === form.dataset.id);
    if (!goal || !Number.isFinite(amount) || amount <= 0) return;
    goal.saved = Math.min(goal.target, goal.saved + amount);
    flash = money(amount) + ' added to “' + goal.name + '” — ' + money(goal.saved) + ' of ' + money(goal.target) + ' saved.';
  } else if (kind === 'settings') {
    const income = parseFloat(f.monthIncome);
    if (!f.household || !Number.isFinite(income) || income < 0) return;
    data.household = f.household;
    data.members = f.members || data.members;
    data.monthIncome = income;
    flash = 'Settings saved for ' + f.household + '.';
  }
  save(data);
  render();
});

view.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  const id = btn.dataset.id;

  if (action === 'delete-tx') {
    const tx = data.transactions.find((t) => t.id === id);
    data.transactions = data.transactions.filter((t) => t.id !== id);
    if (tx) flash = 'Deleted “' + tx.desc + '”.';
  } else if (action === 'pay-bill' || action === 'unpay-bill') {
    const bill = data.bills.find((b) => b.id === id);
    if (bill) {
      bill.paid = action === 'pay-bill';
      flash = bill.paid ? '“' + bill.name + '” marked paid.' : '“' + bill.name + '” marked unpaid.';
    }
  } else if (action === 'export-data') {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'homeledger-november-2026.json';
    a.click();
    URL.revokeObjectURL(a.href);
    flash = 'Exported a JSON copy of the household’s figures.';
    save(data);
    render();
    return;
  } else if (action === 'reset-data') {
    if (!window.confirm('Reset to the demo household? Your changes will be cleared.')) return;
    data = reset();
    txQuery = { q: '', cat: '' };
    flash = 'Reset to the demo household’s November figures.';
  } else {
    return;
  }
  save(data);
  render();
});

view.addEventListener('input', (event) => {
  const el = event.target;
  if (el.id === 'tx-search') {
    txQuery.q = el.value;
    const cat = document.getElementById('tx-cat');
    if (cat) txQuery.cat = cat.value;
    render();
    const search = document.getElementById('tx-search');
    if (search) { search.focus(); search.setSelectionRange(search.value.length, search.value.length); }
  }
});

view.addEventListener('change', (event) => {
  const el = event.target;
  if (el.id === 'tx-cat') {
    txQuery.cat = el.value;
    const search = document.getElementById('tx-search');
    if (search) txQuery.q = search.value;
    render();
    return;
  }
  if (el.dataset.budgetCat) {
    const budget = data.budgets.find((b) => b.cat === el.dataset.budgetCat);
    const value = parseFloat(el.value);
    if (budget && Number.isFinite(value) && value >= 0) {
      budget.limit = value;
      save(data);
      flash = el.dataset.budgetCat + ' budget set to ' + money(value) + ' a month.';
      render();
    }
  }
});

window.addEventListener('hashchange', render);
render();
