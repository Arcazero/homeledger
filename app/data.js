// HomeLedger data: the demo household's figures, kept in localStorage.
// All money is USD. The seed is one household's November 2026, written for this site.

export const CATEGORIES = {
  Groceries: '#1d5c3f',
  Housing: '#2f5d8a',
  Transport: '#b7791f',
  Utilities: '#6b7f59',
  Dining: '#a43a2a',
  Health: '#7a4a8a',
  Fun: '#c25e7a',
  Kids: '#3f8f7a',
  Income: '#1d5c3f',
  Other: '#8a8378',
};

const SEED = {
  household: 'The Alvarez Family',
  members: 'Maya & Tom Alvarez, kids Leo (9) and June (6)',
  monthIncome: 6400,
  month: '2026-11',
  transactions: [
    { id: 't01', date: '2026-11-26', desc: 'Weekly shop — GreenMart', cat: 'Groceries', amount: -148.20 },
    { id: 't02', date: '2026-11-25', desc: 'Paycheck — Maya (City Library)', cat: 'Income', amount: 2850.00 },
    { id: 't03', date: '2026-11-24', desc: 'Gas — Shell, Route 9', cat: 'Transport', amount: -42.10 },
    { id: 't04', date: '2026-11-23', desc: 'Electric bill — City Power', cat: 'Utilities', amount: -96.45 },
    { id: 't05', date: '2026-11-22', desc: 'Pizza night — Tony’s', cat: 'Dining', amount: -38.75 },
    { id: 't06', date: '2026-11-21', desc: 'Kids’ shoes — June', cat: 'Kids', amount: -54.99 },
    { id: 't07', date: '2026-11-20', desc: 'Paycheck — Tom (Northside Garage)', cat: 'Income', amount: 3100.00 },
    { id: 't08', date: '2026-11-19', desc: 'Weekly shop — GreenMart', cat: 'Groceries', amount: -132.60 },
    { id: 't09', date: '2026-11-18', desc: 'Internet — FiberCo', cat: 'Utilities', amount: -59.00 },
    { id: 't10', date: '2026-11-17', desc: 'Dentist — Leo checkup', cat: 'Health', amount: -85.00 },
    { id: 't11', date: '2026-11-15', desc: 'Movie night — Regal', cat: 'Fun', amount: -46.50 },
    { id: 't12', date: '2026-11-14', desc: 'Bus passes — monthly', cat: 'Transport', amount: -72.00 },
    { id: 't13', date: '2026-11-12', desc: 'Weekly shop — GreenMart', cat: 'Groceries', amount: -121.40 },
    { id: 't14', date: '2026-11-11', desc: 'Rent — November', cat: 'Housing', amount: -1450.00 },
    { id: 't15', date: '2026-11-10', desc: 'Pharmacy — June antibiotics', cat: 'Health', amount: -28.30 },
    { id: 't16', date: '2026-11-08', desc: 'Lunch — Maya & coworkers', cat: 'Dining', amount: -24.80 },
    { id: 't17', date: '2026-11-07', desc: 'Weekly shop — GreenMart', cat: 'Groceries', amount: -139.85 },
    { id: 't18', date: '2026-11-06', desc: 'Water bill — City Water', cat: 'Utilities', amount: -41.20 },
    { id: 't19', date: '2026-11-05', desc: 'Leo’s football boots', cat: 'Kids', amount: -67.50 },
    { id: 't20', date: '2026-11-04', desc: 'Coffee & pastries — Sunday', cat: 'Dining', amount: -18.60 },
    { id: 't21', date: '2026-11-03', desc: 'Car insurance — monthly', cat: 'Transport', amount: -118.00 },
    { id: 't22', date: '2026-11-02', desc: 'Weekly shop — GreenMart', cat: 'Groceries', amount: -127.30 },
    { id: 't23', date: '2026-11-01', desc: 'Farmers market — apples & bread', cat: 'Groceries', amount: -22.40 },
    { id: 't24', date: '2026-11-01', desc: 'Birthday gift — Grandma Rose', cat: 'Fun', amount: -35.00 },
    { id: 't25', date: '2026-10-30', desc: 'Paycheck — Tom (overtime)', cat: 'Income', amount: 420.00 },
    { id: 't26', date: '2026-10-28', desc: 'Weekly shop — GreenMart', cat: 'Groceries', amount: -118.90 },
  ],
  budgets: [
    { cat: 'Groceries', limit: 720 },
    { cat: 'Housing', limit: 1450 },
    { cat: 'Transport', limit: 320 },
    { cat: 'Utilities', limit: 260 },
    { cat: 'Dining', limit: 220 },
    { cat: 'Health', limit: 200 },
    { cat: 'Fun', limit: 180 },
    { cat: 'Kids', limit: 200 },
  ],
  bills: [
    { id: 'b1', name: 'Rent', amount: 1450.00, due: '2026-11-01', paid: true, note: 'Landlord — bank transfer' },
    { id: 'b2', name: 'Electric — City Power', amount: 96.45, due: '2026-11-23', paid: true, note: 'Auto-pay' },
    { id: 'b3', name: 'Internet — FiberCo', amount: 59.00, due: '2026-11-18', paid: true, note: 'Auto-pay' },
    { id: 'b4', name: 'Water — City Water', amount: 41.20, due: '2026-11-06', paid: true, note: 'Auto-pay' },
    { id: 'b5', name: 'Car insurance', amount: 118.00, due: '2026-11-03', paid: true, note: 'Annual policy, monthly' },
    { id: 'b6', name: 'Phone — Maya + Tom', amount: 86.00, due: '2026-11-28', paid: false, note: 'Due Friday' },
    { id: 'b7', name: 'Gym — Family plan', amount: 54.00, due: '2026-11-29', paid: false, note: 'Due Saturday' },
    { id: 'b8', name: 'School lunches — Leo & June', amount: 120.00, due: '2026-12-01', paid: false, note: 'December, pay early' },
  ],
  goals: [
    { id: 'g1', name: 'Emergency fund', target: 5000, saved: 3250, note: '3 months of essentials' },
    { id: 'g2', name: 'Summer trip — Lake House', target: 1800, saved: 940, note: 'July 2027, one week' },
    { id: 'g3', name: 'Leo’s bike', target: 320, saved: 210, note: 'Birthday in March' },
    { id: 'g4', name: 'New washing machine', target: 650, saved: 120, note: 'Current one is 11 years old' },
  ],
};

const KEY = 'homeledger-v1';

function clone(x) { return JSON.parse(JSON.stringify(x)); }

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (data && Array.isArray(data.transactions)) return data;
    }
  } catch { /* corrupted storage: fall back to the seed */ }
  return clone(SEED);
}

export function save(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage full or blocked */ }
}

export function reset() {
  const data = clone(SEED);
  save(data);
  return data;
}

export function money(n) {
  const sign = n < 0 ? '−' : '';
  return sign + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function monthName(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function spentByCategory(data, ym) {
  const out = {};
  for (const t of data.transactions) {
    if (t.amount < 0 && t.date.startsWith(ym)) {
      out[t.cat] = (out[t.cat] || 0) + Math.abs(t.amount);
    }
  }
  return out;
}

export function totals(data, ym) {
  let income = 0, spent = 0;
  for (const t of data.transactions) {
    if (!t.date.startsWith(ym)) continue;
    if (t.amount > 0) income += t.amount;
    else spent += Math.abs(t.amount);
  }
  return { income, spent, left: income - spent };
}

export function monthTransactions(data, ym) {
  return data.transactions
    .filter((t) => t.date.startsWith(ym))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}
