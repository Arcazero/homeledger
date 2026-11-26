// HomeLedger views: one HTML builder per page. No network, no framework.
// Event wiring lives in main.js (delegation on #view); these builders only render.

import { CATEGORIES, money, monthTransactions, spentByCategory, totals } from './data.js';

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function dot(cat) {
  return '<span class="cat-dot" style="background:' + (CATEGORIES[cat] || '#8a8378') + '"></span>';
}

function pct(spent, limit) {
  return limit > 0 ? Math.round((spent / limit) * 100) : 0;
}

function barClass(p) {
  return p > 100 ? 'over' : p > 85 ? 'warn' : '';
}

export function viewDashboard(data) {
  const ym = data.month;
  const t = totals(data, ym);
  const spent = spentByCategory(data, ym);
  const rate = t.income > 0 ? Math.round(((t.income - t.spent) / t.income) * 100) : 0;
  const unpaid = data.bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const recent = monthTransactions(data, ym).slice(0, 6);
  const topBudgets = data.budgets
    .map((b) => ({ ...b, spent: spent[b.cat] || 0 }))
    .sort((a, b) => pct(b.spent, b.limit) - pct(a.spent, a.limit))
    .slice(0, 4);
  const topCats = Object.entries(spent)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([cat, value]) => ({ label: cat, value, color: CATEGORIES[cat] }));

  return `
  <div class="page-head">
    <h1>Good morning, ${esc(data.household)}</h1>
    <p class="muted">${esc(data.members)} · ${money(t.left)} left of ${money(t.income)} November income.</p>
  </div>
  <div class="grid grid-3">
    <section class="card stat">
      <p class="label">Income · November</p>
      <p class="value num pos">${money(t.income)}</p>
      <p class="sub">Paychecks received so far</p>
    </section>
    <section class="card stat">
      <p class="label">Spent · November</p>
      <p class="value num neg">${money(t.spent)}</p>
      <p class="sub">${money(data.monthIncome - t.spent)} under the ${money(data.monthIncome)} plan</p>
    </section>
    <section class="card stat">
      <p class="label">Left to spend</p>
      <p class="value num">${money(t.left)}</p>
      <p class="sub"><span class="pill ${rate < 10 ? 'warn' : ''}">Saving ${rate}% of income</span></p>
    </section>
  </div>
  <div class="grid grid-2" style="margin-top:1rem">
    <section class="card span-2">
      <h2>Spending by category <span class="small muted">November</span></h2>
      <canvas class="chart" id="chart-bars" data-chart="bars" role="img" aria-label="Bar chart of November spending by category"></canvas>
      <p class="legend">${topCats.map((c) => `<span>${dot(c.label)}${esc(c.label)} · ${money(c.value)}</span>`).join('')}</p>
    </section>
    <section class="card">
      <h2>Budgets to watch</h2>
      ${topBudgets.map((b) => {
        const p = pct(b.spent, b.limit);
        return `<div class="budget-row">
          <div class="row-top"><span>${dot(b.cat)}${esc(b.cat)}</span><span class="pct">${p}%</span></div>
          <div class="bar"><i class="${barClass(p)}" style="width:${Math.min(100, p)}%"></i></div>
          <div class="row-sub"><span>${money(b.spent)} of ${money(b.limit)}</span><span>${p > 100 ? 'Over by ' + money(b.spent - b.limit) : money(b.limit - b.spent) + ' left'}</span></div>
        </div>`;
      }).join('')}
      <p style="margin:.7rem 0 0"><a href="#/budgets">See all budgets →</a></p>
    </section>
    <section class="card">
      <h2>Upcoming bills <span class="pill ${unpaid.length ? 'warn' : ''}">${unpaid.length} unpaid · ${money(unpaidTotal)}</span></h2>
      ${unpaid.length === 0 ? '<p class="empty">All bills are paid. Nice work.</p>' : `<ul class="tx-list">${unpaid.slice(0, 4).map((b) => `
        <li><span class="desc"><strong>${esc(b.name)}</strong><small>Due ${esc(b.due)}</small></span>
        <span class="amt num">${money(b.amount)}</span>
        <button class="small" data-action="pay-bill" data-id="${b.id}">Mark paid</button></li>`).join('')}</ul>`}
      <p style="margin:.7rem 0 0"><a href="#/bills">See all bills →</a></p>
    </section>
    <section class="card">
      <h2>Recent transactions</h2>
      <ul class="tx-list">${recent.map((t) => `
        <li><span class="desc">${dot(t.cat)}<strong>${esc(t.desc)}</strong><small>${esc(t.date)} · ${esc(t.cat)}</small></span>
        <span class="amt num ${t.amount < 0 ? 'neg' : 'pos'}">${money(t.amount)}</span></li>`).join('')}</ul>
      <p style="margin:.7rem 0 0"><a href="#/transactions">See all transactions →</a></p>
    </section>
  </div>`;
}

export function viewTransactions(data, query) {
  const q = (query.q || '').toLowerCase();
  const cat = query.cat || '';
  const all = monthTransactions(data, data.month);
  const rows = all.filter((t) => (!cat || t.cat === cat) && (!q || t.desc.toLowerCase().includes(q) || t.cat.toLowerCase().includes(q)));
  const cats = Object.keys(CATEGORIES).filter((c) => c !== 'Income');

  return `
  <div class="page-head">
    <h1>Transactions</h1>
    <p class="muted">${rows.length} of ${all.length} November transactions · newest first.</p>
  </div>
  <section class="card">
    <h2>Add a transaction</h2>
    <form class="inline" data-form="add-tx">
      <label class="field"><span>Date</span><input type="date" name="date" value="2026-11-26" required></label>
      <label class="field"><span>Description</span><input type="text" name="desc" placeholder="e.g. Weekly shop — GreenMart" required maxlength="80" style="width:15rem"></label>
      <label class="field"><span>Category</span><select name="cat">${cats.map((c) => `<option>${c}</option>`).join('')}</select></label>
      <label class="field"><span>Amount ($)</span><input type="number" name="amount" step="0.01" min="0.01" placeholder="0.00" required></label>
      <label class="field"><span>Type</span><select name="kind"><option value="expense">Expense</option><option value="income">Income</option></select></label>
      <button type="submit">Add</button>
    </form>
  </section>
  <section class="card" style="margin-top:1rem">
    <div class="toolbar">
      <input type="search" id="tx-search" placeholder="Search transactions…" value="${esc(query.q || '')}" aria-label="Search transactions">
      <select id="tx-cat" aria-label="Filter by category">
        <option value="">All categories</option>
        ${Object.keys(CATEGORIES).map((c) => `<option ${c === cat ? 'selected' : ''}>${c}</option>`).join('')}
      </select>
    </div>
    ${rows.length === 0 ? '<p class="empty">No transactions match that search.</p>' : `
    <table>
      <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="amount">Amount</th><th></th></tr></thead>
      <tbody>${rows.map((t) => `<tr>
        <td class="num">${esc(t.date.slice(5))}</td>
        <td>${esc(t.desc)}</td>
        <td>${dot(t.cat)}${esc(t.cat)}</td>
        <td class="amount num ${t.amount < 0 ? 'neg' : 'pos'}">${money(t.amount)}</td>
        <td><button class="danger" data-action="delete-tx" data-id="${t.id}">Delete</button></td>
      </tr>`).join('')}</tbody>
    </table>`}
  </section>`;
}

export function viewBudgets(data) {
  const spent = spentByCategory(data, data.month);
  const totalLimit = data.budgets.reduce((s, b) => s + b.limit, 0);
  const totalSpent = data.budgets.reduce((s, b) => s + (spent[b.cat] || 0), 0);

  return `
  <div class="page-head">
    <h1>Budgets</h1>
    <p class="muted">${money(totalSpent)} spent of ${money(totalLimit)} budgeted for November · ${money(totalLimit - totalSpent)} still in the plan.</p>
  </div>
  <section class="card">
    <h2>November budgets <span class="small muted">Change a limit and it saves at once</span></h2>
    ${data.budgets.map((b) => {
      const s = spent[b.cat] || 0;
      const p = pct(s, b.limit);
      return `<div class="budget-row">
        <div class="row-top"><span>${dot(b.cat)}${esc(b.cat)}</span><span class="pct">${p}% · ${money(s)} of ${money(b.limit)}</span></div>
        <div class="bar"><i class="${barClass(p)}" style="width:${Math.min(100, p)}%"></i></div>
        <div class="row-sub">
          <span>${p > 100 ? 'Over budget by ' + money(s - b.limit) + '.' : money(b.limit - s) + ' left for the month.'}</span>
          <label>Monthly limit $ <input type="number" min="0" step="10" value="${b.limit}" data-budget-cat="${esc(b.cat)}" aria-label="${esc(b.cat)} monthly limit"></label>
        </div>
      </div>`;
    }).join('')}
  </section>
  <section class="card" style="margin-top:1rem">
    <h2>How budgets work here</h2>
    <p>Each budget is a monthly cap for one category. Spending counts from the transactions page, so adding a receipt updates the bar right away. A bar turns amber past 85% and red when the cap is passed — nothing here is a guess: every figure comes from the household's own transactions.</p>
  </section>`;
}

export function viewBills(data) {
  const unpaid = data.bills.filter((b) => !b.paid);
  const paid = data.bills.filter((b) => b.paid);
  const today = '2026-11-26';
  function dueLabel(b) {
    if (b.paid) return '<span class="due">Paid</span>';
    if (b.due < today) return '<span class="due overdue">Overdue · ' + esc(b.due) + '</span>';
    const days = Math.round((new Date(b.due) - new Date(today)) / 86400000);
    if (days <= 3) return '<span class="due soon">Due in ' + days + ' day' + (days === 1 ? '' : 's') + ' · ' + esc(b.due) + '</span>';
    return '<span class="due">Due ' + esc(b.due) + '</span>';
  }
  function row(b) {
    return `<div class="bill-row">
      <span class="grow"><strong>${esc(b.name)}</strong><br><span class="muted small">${esc(b.note || '')}</span></span>
      ${dueLabel(b)}
      <span class="amt num"><strong>${money(b.amount)}</strong></span>
      ${b.paid
        ? `<button class="ghost small" data-action="unpay-bill" data-id="${b.id}">Mark unpaid</button>`
        : `<button class="small" data-action="pay-bill" data-id="${b.id}">Mark paid</button>`}
    </div>`;
  }
  return `
  <div class="page-head">
    <h1>Bills</h1>
    <p class="muted">${unpaid.length} unpaid · ${money(unpaid.reduce((s, b) => s + b.amount, 0))} still to pay in November.</p>
  </div>
  <section class="card">
    <h2>To pay</h2>
    ${unpaid.length === 0 ? '<p class="empty">Nothing due — every bill is paid.</p>' : unpaid.map(row).join('')}
  </section>
  <section class="card" style="margin-top:1rem">
    <h2>Paid</h2>
    ${paid.length === 0 ? '<p class="empty">No bills paid yet this month.</p>' : paid.map(row).join('')}
  </section>
  <section class="card" style="margin-top:1rem">
    <h2>Add a bill</h2>
    <form class="inline" data-form="add-bill">
      <label class="field"><span>Name</span><input type="text" name="name" placeholder="e.g. Phone — Maya + Tom" required maxlength="60"></label>
      <label class="field"><span>Amount ($)</span><input type="number" name="amount" step="0.01" min="0.01" required></label>
      <label class="field"><span>Due date</span><input type="date" name="due" value="2026-11-30" required></label>
      <label class="field"><span>Note</span><input type="text" name="note" placeholder="e.g. Auto-pay" maxlength="60"></label>
      <button type="submit">Add bill</button>
    </form>
  </section>`;
}

export function viewGoals(data) {
  return `
  <div class="page-head">
    <h1>Savings goals</h1>
    <p class="muted">${money(data.goals.reduce((s, g) => s + g.saved, 0))} saved toward ${money(data.goals.reduce((s, g) => s + g.target, 0))} of goals.</p>
  </div>
  <div class="grid grid-2">
    ${data.goals.map((g) => {
      const p = Math.round((g.saved / g.target) * 100);
      return `<section class="card goal-row" style="display:block">
        <h2>${esc(g.name)}</h2>
        <p class="muted small">${esc(g.note || '')}</p>
        <p class="num" style="margin:.2rem 0"><strong>${money(g.saved)}</strong> of ${money(g.target)} · ${p}%</p>
        <div class="bar"><i style="width:${Math.min(100, p)}%"></i></div>
        <p class="small" style="margin:.5rem 0 0">${money(g.target - g.saved)} to go.</p>
        <form class="inline" data-form="add-saving" data-id="${g.id}">
          <label class="field"><span>Add savings ($)</span><input type="number" name="amount" step="1" min="1" max="${g.target - g.saved}" placeholder="50" required></label>
          <button type="submit">Add</button>
        </form>
      </section>`;
    }).join('')}
  </div>
  <section class="card" style="margin-top:1rem">
    <h2>Start a new goal</h2>
    <form class="inline" data-form="add-goal">
      <label class="field"><span>Goal name</span><input type="text" name="name" placeholder="e.g. New bikes for the kids" required maxlength="60"></label>
      <label class="field"><span>Target ($)</span><input type="number" name="target" step="10" min="10" required></label>
      <label class="field"><span>Already saved ($)</span><input type="number" name="saved" step="1" min="0" value="0"></label>
      <label class="field"><span>Note</span><input type="text" name="note" placeholder="e.g. By next summer" maxlength="80"></label>
      <button type="submit">Add goal</button>
    </form>
  </section>`;
}

export function viewReports(data) {
  const ym = data.month;
  const spent = spentByCategory(data, ym);
  const weeks = [
    { label: 'Nov 1–7', from: '2026-11-01', to: '2026-11-07' },
    { label: 'Nov 8–14', from: '2026-11-08', to: '2026-11-14' },
    { label: 'Nov 15–21', from: '2026-11-15', to: '2026-11-21' },
    { label: 'Nov 22–26', from: '2026-11-22', to: '2026-11-26' },
  ].map((w) => ({
    label: w.label,
    value: data.transactions
      .filter((t) => t.amount < 0 && t.date >= w.from && t.date <= w.to)
      .reduce((s, t) => s + Math.abs(t.amount), 0),
    color: '#1d5c3f',
  }));
  const cats = Object.entries(spent)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, value]) => ({ label: cat, value, color: CATEGORIES[cat] }));
  const t = totals(data, ym);
  const biggest = data.transactions
    .filter((x) => x.amount < 0 && x.date.startsWith(ym))
    .sort((a, b) => a.amount - b.amount)[0];
  const avgDay = t.spent / 26;

  return `
  <div class="page-head">
    <h1>Reports</h1>
    <p class="muted">November 2026, from the household's own transactions — no estimates.</p>
  </div>
  <div class="grid grid-3">
    <section class="card stat"><p class="label">Total spent</p><p class="value num neg">${money(t.spent)}</p><p class="sub">${money(avgDay)} a day on average</p></section>
    <section class="card stat"><p class="label">Biggest single cost</p><p class="value num" style="font-size:1.4rem">${esc(biggest ? biggest.desc : '—')}</p><p class="sub">${biggest ? money(Math.abs(biggest.amount)) + ' · ' + esc(biggest.date) : ''}</p></section>
    <section class="card stat"><p class="label">Income vs spending</p><p class="value num">${money(t.income)} <span class="muted" style="font-size:1rem">in</span> · ${money(t.spent)} <span class="muted" style="font-size:1rem">out</span></p><p class="sub">${money(t.left)} kept this month</p></section>
  </div>
  <div class="grid grid-2" style="margin-top:1rem">
    <section class="card">
      <h2>Spending by week</h2>
      <canvas class="chart" id="chart-weeks" data-chart="weeks" role="img" aria-label="Bar chart of spending by week in November"></canvas>
    </section>
    <section class="card">
      <h2>Where the money went</h2>
      <canvas class="chart" id="chart-donut" data-chart="donut" role="img" aria-label="Donut chart of spending by category"></canvas>
      <p class="legend">${cats.map((c) => `<span>${dot(c.label)}${esc(c.label)} · ${money(c.value)}</span>`).join('')}</p>
    </section>
  </div>
  <section class="card" style="margin-top:1rem">
    <h2>Category breakdown</h2>
    <table>
      <thead><tr><th>Category</th><th class="amount">Spent</th><th class="amount">Share</th><th class="amount">Budget</th><th class="amount">Left</th></tr></thead>
      <tbody>${cats.map((c) => {
        const b = data.budgets.find((x) => x.cat === c.label);
        const limit = b ? b.limit : 0;
        return `<tr><td>${dot(c.label)}${esc(c.label)}</td><td class="amount num">${money(c.value)}</td><td class="amount num">${Math.round((c.value / t.spent) * 100)}%</td><td class="amount num">${limit ? money(limit) : '—'}</td><td class="amount num ${limit && c.value > limit ? 'neg' : 'pos'}">${limit ? money(limit - c.value) : '—'}</td></tr>`;
      }).join('')}</tbody>
    </table>
  </section>`;
}

export function viewSettings(data) {
  return `
  <div class="page-head">
    <h1>Settings</h1>
    <p class="muted">Your household, your figures. Everything is stored in this browser only.</p>
  </div>
  <section class="card">
    <h2>Household</h2>
    <form class="inline" data-form="settings">
      <label class="field"><span>Household name</span><input type="text" name="household" value="${esc(data.household)}" required maxlength="60"></label>
      <label class="field"><span>Members</span><input type="text" name="members" value="${esc(data.members)}" maxlength="100" style="width:20rem"></label>
      <label class="field"><span>Monthly income plan ($)</span><input type="number" name="monthIncome" step="50" min="0" value="${data.monthIncome}" required></label>
      <button type="submit">Save settings</button>
    </form>
  </section>
  <section class="card" style="margin-top:1rem">
    <h2>Your data</h2>
    <dl class="kv">
      <dt>Transactions</dt><dd>${data.transactions.length} saved</dd>
      <dt>Budgets</dt><dd>${data.budgets.length} categories</dd>
      <dt>Bills</dt><dd>${data.bills.length} tracked</dd>
      <dt>Goals</dt><dd>${data.goals.length} saving toward</dd>
    </dl>
    <p style="margin-top:.8rem">
      <button class="ghost" data-action="export-data">Export a copy (JSON)</button>
      <button class="danger" data-action="reset-data">Reset to the demo household</button>
    </p>
    <p class="muted small">Export downloads a JSON file of the household's figures. Reset restores the Alvarez family's November figures and clears anything you changed.</p>
  </section>`;
}
