// HomeLedger pages: each section of the site is one function that returns HTML.
// No event wiring here — app.js listens on #app and handles every control.

import {
  CATEGORY_LIST, PALETTE, fmt, monthEntries, monthLabel, monthTotals, spendPerCategory,
} from './store.js';

function safe(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

function swatch(cat) {
  return '<span class="dot" style="background:' + (PALETTE[cat] || '#8a8378') + '"></span>';
}

function usedPct(spent, cap) {
  return cap > 0 ? Math.round((spent / cap) * 100) : 0;
}

function barTone(p) {
  if (p > 100) return 'over';
  if (p > 85) return 'warn';
  return '';
}

function capRow(cat, spent, cap) {
  const p = usedPct(spent, cap);
  const left = cap - spent;
  return '<div class="cap-row">'
    + '<div class="cap-head"><span>' + swatch(cat) + safe(cat) + '</span>'
    + '<span class="cap-pct">' + p + '%</span></div>'
    + '<div class="meter"><i class="' + barTone(p) + '" style="width:' + Math.min(100, p) + '%"></i></div>'
    + '<div class="cap-foot"><span>' + fmt(spent) + ' of ' + fmt(cap) + '</span>'
    + '<span>' + (p > 100 ? 'Over by ' + fmt(spent - cap) : fmt(left) + ' left') + '</span></div>'
    + '</div>';
}

export function homePage(state) {
  const ym = state.month;
  const totals = monthTotals(state, ym);
  const spent = spendPerCategory(state, ym);
  const saveRate = totals.income > 0
    ? Math.round(((totals.income - totals.spent) / totals.income) * 100)
    : 0;
  const open = state.dues.filter((bill) => !bill.paid);
  const openTotal = open.reduce((sum, bill) => sum + bill.amount, 0);
  const latest = monthEntries(state, ym).slice(0, 6);
  const watch = state.caps
    .map((cap) => ({ ...cap, spent: spent[cap.cat] || 0 }))
    .sort((a, b) => usedPct(b.spent, b.cap) - usedPct(a.spent, a.cap))
    .slice(0, 4);
  const topSpend = Object.entries(spent)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  return ''
    + '<header class="intro"><h1>Your money this month, ' + safe(state.family) + '</h1>'
    + '<p class="dim">' + safe(state.who) + ' · ' + fmt(totals.left)
    + ' still to spend from ' + fmt(totals.income) + ' of November income.</p></header>'
    + '<div class="tiles tiles-3">'
    + '<section class="panel figure"><p class="figure-label">Money in · November</p>'
    + '<p class="figure-value good">' + fmt(totals.income) + '</p>'
    + '<p class="figure-note">Paychecks that have arrived so far</p></section>'
    + '<section class="panel figure"><p class="figure-label">Money out · November</p>'
    + '<p class="figure-value bad">' + fmt(totals.spent) + '</p>'
    + '<p class="figure-note">' + fmt(state.plan - totals.spent) + ' under the ' + fmt(state.plan) + ' plan</p></section>'
    + '<section class="panel figure"><p class="figure-label">Still to spend</p>'
    + '<p class="figure-value">' + fmt(totals.left) + '</p>'
    + '<p class="figure-note"><span class="tag' + (saveRate < 10 ? ' warn' : '') + '">Saving ' + saveRate + '% of income</span></p></section>'
    + '</div>'
    + '<div class="tiles tiles-2">'
    + '<section class="panel wide"><h2>Spending by category <span class="dim small">November</span></h2>'
    + '<canvas class="graph" id="graph-bars" data-graph="bars" role="img" aria-label="Bar chart of November spending by category"></canvas>'
    + '<p class="key">' + topSpend.map(([cat, value]) => '<span>' + swatch(cat) + safe(cat) + ' · ' + fmt(value) + '</span>').join('') + '</p></section>'
    + '<section class="panel"><h2>Budgets to watch</h2>'
    + watch.map((cap) => capRow(cap.cat, cap.spent, cap.cap)).join('')
    + '<p class="more"><a href="#/budgets">All budgets →</a></p></section>'
    + '<section class="panel"><h2>Upcoming bills <span class="tag' + (open.length ? ' warn' : '') + '">' + open.length + ' unpaid · ' + fmt(openTotal) + '</span></h2>'
    + (open.length === 0
      ? '<p class="blank">Every bill is paid. Well done.</p>'
      : '<ul class="rows">' + open.slice(0, 4).map((bill) => '<li><span class="grow"><strong>'
        + safe(bill.name) + '</strong><small>Due ' + safe(bill.due) + '</small></span>'
        + '<span class="amount">' + fmt(bill.amount) + '</span>'
        + '<button class="btn-small" data-do="pay" data-id="' + bill.id + '">Mark paid</button></li>').join('') + '</ul>')
    + '<p class="more"><a href="#/bills">All bills →</a></p></section>'
    + '<section class="panel"><h2>Recent spending</h2>'
    + '<ul class="rows">' + latest.map((entry) => '<li><span class="grow">' + swatch(entry.cat)
      + '<strong>' + safe(entry.what) + '</strong><small>' + safe(entry.date) + ' · ' + safe(entry.cat) + '</small></span>'
      + '<span class="amount ' + (entry.amount < 0 ? 'bad' : 'good') + '">' + fmt(entry.amount) + '</span></li>').join('') + '</ul>'
    + '<p class="more"><a href="#/transactions">All transactions →</a></p></section>'
    + '</div>';
}

export function transactionsPage(state, filter) {
  const search = (filter.q || '').toLowerCase();
  const cat = filter.cat || '';
  const all = monthEntries(state, state.month);
  const shown = all.filter((entry) => (!cat || entry.cat === cat)
    && (!search || entry.what.toLowerCase().includes(search) || entry.cat.toLowerCase().includes(search)));
  const spendCats = CATEGORY_LIST.filter((c) => c !== 'Income');

  return ''
    + '<header class="intro"><h1>Transactions</h1>'
    + '<p class="dim">' + shown.length + ' of ' + all.length + ' November transactions · newest first.</p></header>'
    + '<section class="panel"><h2>Add a transaction</h2>'
    + '<form class="form-row" data-form="add-entry">'
    + '<label class="field"><span>Date</span><input type="date" name="date" value="2026-11-26" required></label>'
    + '<label class="field"><span>What was it?</span><input type="text" name="what" placeholder="e.g. Weekly shop — GreenMart" required maxlength="80" style="width:15rem"></label>'
    + '<label class="field"><span>Category</span><select name="cat">' + spendCats.map((c) => '<option>' + c + '</option>').join('') + '</select></label>'
    + '<label class="field"><span>Amount ($)</span><input type="number" name="amount" step="0.01" min="0.01" placeholder="0.00" required></label>'
    + '<label class="field"><span>Type</span><select name="kind"><option value="out">Spending</option><option value="in">Income</option></select></label>'
    + '<button type="submit">Add it</button></form></section>'
    + '<section class="panel"><div class="tools">'
    + '<input type="search" id="find-tx" placeholder="Search transactions…" value="' + safe(filter.q || '') + '" aria-label="Search transactions">'
    + '<select id="pick-cat" aria-label="Filter by category"><option value="">All categories</option>'
    + CATEGORY_LIST.map((c) => '<option' + (c === cat ? ' selected' : '') + '>' + c + '</option>').join('')
    + '</select></div>'
    + (shown.length === 0
      ? '<p class="blank">Nothing matches that search.</p>'
      : '<table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="right">Amount</th><th></th></tr></thead><tbody>'
      + shown.map((entry) => '<tr><td class="tabular">' + safe(entry.date.slice(5)) + '</td>'
        + '<td>' + safe(entry.what) + '</td>'
        + '<td>' + swatch(entry.cat) + safe(entry.cat) + '</td>'
        + '<td class="right tabular ' + (entry.amount < 0 ? 'bad' : 'good') + '">' + fmt(entry.amount) + '</td>'
        + '<td><button class="btn-danger" data-do="remove-entry" data-id="' + entry.id + '">Delete</button></td></tr>').join('')
      + '</tbody></table>')
    + '</section>';
}

export function budgetsPage(state) {
  const spent = spendPerCategory(state, state.month);
  const capTotal = state.caps.reduce((sum, cap) => sum + cap.cap, 0);
  const spentTotal = state.caps.reduce((sum, cap) => sum + (spent[cap.cat] || 0), 0);

  return ''
    + '<header class="intro"><h1>Budgets</h1>'
    + '<p class="dim">' + fmt(spentTotal) + ' spent of ' + fmt(capTotal) + ' planned for November · '
    + fmt(capTotal - spentTotal) + ' still in the plan.</p></header>'
    + '<section class="panel"><h2>November budgets <span class="dim small">Change a limit and it saves straight away</span></h2>'
    + state.caps.map((cap) => {
      const used = spent[cap.cat] || 0;
      const p = usedPct(used, cap.cap);
      return '<div class="cap-row"><div class="cap-head"><span>' + swatch(cap.cat) + safe(cap.cat) + '</span>'
        + '<span class="cap-pct">' + p + '% · ' + fmt(used) + ' of ' + fmt(cap.cap) + '</span></div>'
        + '<div class="meter"><i class="' + barTone(p) + '" style="width:' + Math.min(100, p) + '%"></i></div>'
        + '<div class="cap-foot"><span>' + (p > 100 ? 'Over budget by ' + fmt(used - cap.cap) + '.' : fmt(cap.cap - used) + ' left for the month.') + '</span>'
        + '<label>Monthly limit $ <input type="number" min="0" step="10" value="' + cap.cap + '" data-cap-cat="' + safe(cap.cat) + '" aria-label="' + safe(cap.cat) + ' monthly limit"></label></div></div>';
    }).join('')
    + '</section>'
    + '<section class="panel"><h2>How the budgets work</h2>'
    + '<p>Each budget is a monthly cap for one category. Spending is counted from the transactions page, so adding a receipt moves the bar at once. A bar goes amber past 85% and red once the cap is passed — and every figure comes from this household’s own transactions, never from a guess.</p></section>';
}

export function billsPage(state) {
  const today = '2026-11-26';
  const open = state.dues.filter((bill) => !bill.paid);
  const done = state.dues.filter((bill) => bill.paid);
  const openTotal = open.reduce((sum, bill) => sum + bill.amount, 0);

  function when(bill) {
    if (bill.paid) return '<span class="when">Paid</span>';
    if (bill.due < today) return '<span class="when late">Overdue · ' + safe(bill.due) + '</span>';
    const days = Math.round((new Date(bill.due) - new Date(today)) / 86400000);
    if (days === 0) return '<span class="when soon">Due today · ' + safe(bill.due) + '</span>';
    if (days <= 3) return '<span class="when soon">Due in ' + days + ' day' + (days === 1 ? '' : 's') + ' · ' + safe(bill.due) + '</span>';
    return '<span class="when">Due ' + safe(bill.due) + '</span>';
  }

  function row(bill) {
    return '<div class="bill"><span class="grow"><strong>' + safe(bill.name) + '</strong><br>'
      + '<span class="dim small">' + safe(bill.note || '') + '</span></span>'
      + when(bill)
      + '<span class="amount"><strong>' + fmt(bill.amount) + '</strong></span>'
      + (bill.paid
        ? '<button class="btn-ghost btn-small" data-do="unpay" data-id="' + bill.id + '">Mark unpaid</button>'
        : '<button class="btn-small" data-do="pay" data-id="' + bill.id + '">Mark paid</button>')
      + '</div>';
  }

  return ''
    + '<header class="intro"><h1>Bills</h1>'
    + '<p class="dim">' + open.length + ' still to pay · ' + fmt(openTotal) + ' outstanding in November.</p></header>'
    + '<section class="panel"><h2>To pay</h2>'
    + (open.length === 0 ? '<p class="blank">Nothing due — every bill is paid.</p>' : open.map(row).join(''))
    + '</section>'
    + '<section class="panel"><h2>Paid</h2>'
    + (done.length === 0 ? '<p class="blank">No bills paid yet this month.</p>' : done.map(row).join(''))
    + '</section>'
    + '<section class="panel"><h2>Add a bill</h2>'
    + '<form class="form-row" data-form="add-bill">'
    + '<label class="field"><span>Name</span><input type="text" name="name" placeholder="e.g. Phone — Maya + Tom" required maxlength="60"></label>'
    + '<label class="field"><span>Amount ($)</span><input type="number" name="amount" step="0.01" min="0.01" required></label>'
    + '<label class="field"><span>Due date</span><input type="date" name="due" value="2026-11-30" required></label>'
    + '<label class="field"><span>Note</span><input type="text" name="note" placeholder="e.g. Auto-pay" maxlength="60"></label>'
    + '<button type="submit">Add bill</button></form></section>';
}

export function goalsPage(state) {
  const savedTotal = state.aims.reduce((sum, goal) => sum + goal.saved, 0);
  const targetTotal = state.aims.reduce((sum, goal) => sum + goal.target, 0);

  return ''
    + '<header class="intro"><h1>Savings goals</h1>'
    + '<p class="dim">' + fmt(savedTotal) + ' saved toward ' + fmt(targetTotal) + ' of goals.</p></header>'
    + '<div class="tiles tiles-2">'
    + state.aims.map((goal) => {
      const p = Math.round((goal.saved / goal.target) * 100);
      const funded = goal.saved >= goal.target;
      return '<section class="panel goal"><h2>' + safe(goal.name) + '</h2>'
        + '<p class="dim small">' + safe(goal.note || '') + '</p>'
        + '<p class="tabular"><strong>' + fmt(goal.saved) + '</strong> of ' + fmt(goal.target) + ' · ' + p + '%</p>'
        + '<div class="meter"><i style="width:' + Math.min(100, p) + '%"></i></div>'
        + '<p class="small">' + (funded ? 'Fully funded.' : fmt(goal.target - goal.saved) + ' to go.') + '</p>'
        + (funded
          ? '<p class="small"><span class="tag">Goal reached</span> Nothing more to save here.</p>'
          : '<form class="form-row" data-form="add-saving" data-id="' + goal.id + '">'
          + '<label class="field"><span>Add savings ($)</span><input type="number" name="amount" step="1" min="1" max="' + (goal.target - goal.saved) + '" placeholder="50" required></label>'
          + '<button type="submit">Add</button></form>')
        + '</section>';
    }).join('')
    + '</div>'
    + '<section class="panel"><h2>Start a new goal</h2>'
    + '<form class="form-row" data-form="add-goal">'
    + '<label class="field"><span>Goal name</span><input type="text" name="name" placeholder="e.g. New bikes for the kids" required maxlength="60"></label>'
    + '<label class="field"><span>Target ($)</span><input type="number" name="target" step="10" min="10" required></label>'
    + '<label class="field"><span>Already saved ($)</span><input type="number" name="saved" step="1" min="0" value="0"></label>'
    + '<label class="field"><span>Note</span><input type="text" name="note" placeholder="e.g. By next summer" maxlength="80"></label>'
    + '<button type="submit">Add goal</button></form></section>';
}

export function reportsPage(state) {
  const ym = state.month;
  const spent = spendPerCategory(state, ym);
  const totals = monthTotals(state, ym);
  const weeks = [
    { label: 'Nov 1–7', from: '2026-11-01', to: '2026-11-07' },
    { label: 'Nov 8–14', from: '2026-11-08', to: '2026-11-14' },
    { label: 'Nov 15–21', from: '2026-11-15', to: '2026-11-21' },
    { label: 'Nov 22–26', from: '2026-11-22', to: '2026-11-26' },
  ].map((week) => ({
    label: week.label,
    value: state.entries
      .filter((entry) => entry.amount < 0 && entry.date >= week.from && entry.date <= week.to)
      .reduce((sum, entry) => sum + Math.abs(entry.amount), 0),
    color: '#1d5c3f',
  }));
  const byCat = Object.entries(spent)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, value]) => ({ label: cat, value, color: PALETTE[cat] }));
  const biggest = state.entries
    .filter((entry) => entry.amount < 0 && entry.date.startsWith(ym))
    .sort((a, b) => a.amount - b.amount)[0];

  return ''
    + '<header class="intro"><h1>Reports</h1>'
    + '<p class="dim">November 2026, worked out from the household’s own transactions — no estimates.</p></header>'
    + '<div class="tiles tiles-3">'
    + '<section class="panel figure"><p class="figure-label">Total spent</p>'
    + '<p class="figure-value bad">' + fmt(totals.spent) + '</p>'
    + '<p class="figure-note">' + fmt(totals.spent / 26) + ' a day on average</p></section>'
    + '<section class="panel figure"><p class="figure-label">Biggest single cost</p>'
    + '<p class="figure-value" style="font-size:1.35rem">' + safe(biggest ? biggest.what : '—') + '</p>'
    + '<p class="figure-note">' + (biggest ? fmt(Math.abs(biggest.amount)) + ' · ' + safe(biggest.date) : '') + '</p></section>'
    + '<section class="panel figure"><p class="figure-label">Money in vs money out</p>'
    + '<p class="figure-value">' + fmt(totals.income) + ' <span class="dim" style="font-size:1rem">in</span> · ' + fmt(totals.spent) + ' <span class="dim" style="font-size:1rem">out</span></p>'
    + '<p class="figure-note">' + fmt(totals.left) + ' kept this month</p></section>'
    + '</div>'
    + '<div class="tiles tiles-2">'
    + '<section class="panel"><h2>Spending by week</h2>'
    + '<canvas class="graph" id="graph-weeks" data-graph="weeks" role="img" aria-label="Bar chart of spending by week in November"></canvas></section>'
    + '<section class="panel"><h2>Where the money went</h2>'
    + '<canvas class="graph" id="graph-ring" data-graph="ring" role="img" aria-label="Ring chart of spending by category"></canvas>'
    + '<p class="key">' + byCat.map((row) => '<span>' + swatch(row.label) + safe(row.label) + ' · ' + fmt(row.value) + '</span>').join('') + '</p></section>'
    + '</div>'
    + '<section class="panel"><h2>Category breakdown</h2><table>'
    + '<thead><tr><th>Category</th><th class="right">Spent</th><th class="right">Share</th><th class="right">Budget</th><th class="right">Left</th></tr></thead><tbody>'
    + byCat.map((row) => {
      const cap = state.caps.find((c) => c.cat === row.label);
      const limit = cap ? cap.cap : 0;
      return '<tr><td>' + swatch(row.label) + safe(row.label) + '</td>'
        + '<td class="right tabular">' + fmt(row.value) + '</td>'
        + '<td class="right tabular">' + Math.round((row.value / totals.spent) * 100) + '%</td>'
        + '<td class="right tabular">' + (limit ? fmt(limit) : '—') + '</td>'
        + '<td class="right tabular ' + (limit && row.value > limit ? 'bad' : 'good') + '">' + (limit ? fmt(limit - row.value) : '—') + '</td></tr>';
    }).join('')
    + '</tbody></table></section>';
}

export function settingsPage(state) {
  return ''
    + '<header class="intro"><h1>Settings</h1>'
    + '<p class="dim">Your household, your figures. Everything is kept in this browser only.</p></header>'
    + '<section class="panel"><h2>Household</h2>'
    + '<form class="form-row" data-form="household">'
    + '<label class="field"><span>Household name</span><input type="text" name="family" value="' + safe(state.family) + '" required maxlength="60"></label>'
    + '<label class="field"><span>Members</span><input type="text" name="who" value="' + safe(state.who) + '" maxlength="100" style="width:20rem"></label>'
    + '<label class="field"><span>Monthly income plan ($)</span><input type="number" name="plan" step="50" min="0" value="' + state.plan + '" required></label>'
    + '<button type="submit">Save settings</button></form></section>'
    + '<section class="panel"><h2>Your data</h2>'
    + '<dl class="facts"><dt>Transactions</dt><dd>' + state.entries.length + ' saved</dd>'
    + '<dt>Budgets</dt><dd>' + state.caps.length + ' categories</dd>'
    + '<dt>Bills</dt><dd>' + state.dues.length + ' tracked</dd>'
    + '<dt>Goals</dt><dd>' + state.aims.length + ' saving toward</dd></dl>'
    + '<p><button class="btn-ghost" data-do="export">Export a copy (JSON)</button> '
    + '<button class="btn-danger" data-do="reset">Reset to the demo household</button></p>'
    + '<p class="dim small">Export downloads a JSON file of the household’s figures. Reset brings back the Alvarez family’s November figures and clears anything you changed.</p></section>';
}
