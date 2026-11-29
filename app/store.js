// HomeLedger — the household's figures and the browser storage that keeps them.
// Everything is USD. The demo household is the Alvarez family, November 2026.
// Nothing here talks to a network: the numbers live in localStorage only.

export const PALETTE = {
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

export const CATEGORY_LIST = [
  'Groceries', 'Housing', 'Transport', 'Utilities',
  'Dining', 'Health', 'Fun', 'Kids', 'Income', 'Other',
];

const DEMO = {
  family: 'The Alvarez Family',
  who: 'Maya & Tom Alvarez, with Leo (9) and June (6)',
  plan: 6400,
  month: '2026-11',
  entries: [
    { id: 'x01', date: '2026-10-28', what: 'Weekly shop — GreenMart', cat: 'Groceries', amount: -118.90 },
    { id: 'x02', date: '2026-10-30', what: 'Paycheck — Tom (overtime)', cat: 'Income', amount: 420.00 },
    { id: 'x03', date: '2026-11-01', what: 'Farmers market — apples & bread', cat: 'Groceries', amount: -22.40 },
    { id: 'x04', date: '2026-11-01', what: 'Birthday gift — Grandma Rose', cat: 'Fun', amount: -35.00 },
    { id: 'x05', date: '2026-11-02', what: 'Weekly shop — GreenMart', cat: 'Groceries', amount: -127.30 },
    { id: 'x06', date: '2026-11-03', what: 'Car insurance — monthly', cat: 'Transport', amount: -118.00 },
    { id: 'x07', date: '2026-11-04', what: 'Coffee & pastries — Sunday', cat: 'Dining', amount: -18.60 },
    { id: 'x08', date: '2026-11-05', what: 'Leo’s football boots', cat: 'Kids', amount: -67.50 },
    { id: 'x09', date: '2026-11-06', what: 'Water bill — City Water', cat: 'Utilities', amount: -41.20 },
    { id: 'x10', date: '2026-11-07', what: 'Weekly shop — GreenMart', cat: 'Groceries', amount: -139.85 },
    { id: 'x11', date: '2026-11-08', what: 'Lunch — Maya & coworkers', cat: 'Dining', amount: -24.80 },
    { id: 'x12', date: '2026-11-10', what: 'Pharmacy — June antibiotics', cat: 'Health', amount: -28.30 },
    { id: 'x13', date: '2026-11-11', what: 'Rent — November', cat: 'Housing', amount: -1450.00 },
    { id: 'x14', date: '2026-11-12', what: 'Weekly shop — GreenMart', cat: 'Groceries', amount: -121.40 },
    { id: 'x15', date: '2026-11-14', what: 'Bus passes — monthly', cat: 'Transport', amount: -72.00 },
    { id: 'x16', date: '2026-11-15', what: 'Movie night — Regal', cat: 'Fun', amount: -46.50 },
    { id: 'x17', date: '2026-11-17', what: 'Dentist — Leo checkup', cat: 'Health', amount: -85.00 },
    { id: 'x18', date: '2026-11-18', what: 'Internet — FiberCo', cat: 'Utilities', amount: -59.00 },
    { id: 'x19', date: '2026-11-19', what: 'Weekly shop — GreenMart', cat: 'Groceries', amount: -132.60 },
    { id: 'x20', date: '2026-11-20', what: 'Paycheck — Tom (Northside Garage)', cat: 'Income', amount: 3100.00 },
    { id: 'x21', date: '2026-11-21', what: 'Kids’ shoes — June', cat: 'Kids', amount: -54.99 },
    { id: 'x22', date: '2026-11-22', what: 'Pizza night — Tony’s', cat: 'Dining', amount: -38.75 },
    { id: 'x23', date: '2026-11-23', what: 'Electric bill — City Power', cat: 'Utilities', amount: -96.45 },
    { id: 'x24', date: '2026-11-24', what: 'Gas — Shell, Route 9', cat: 'Transport', amount: -42.10 },
    { id: 'x25', date: '2026-11-25', what: 'Paycheck — Maya (City Library)', cat: 'Income', amount: 2850.00 },
    { id: 'x26', date: '2026-11-26', what: 'Weekly shop — GreenMart', cat: 'Groceries', amount: -148.20 },
  ],
  caps: [
    { cat: 'Groceries', cap: 720 },
    { cat: 'Housing', cap: 1450 },
    { cat: 'Transport', cap: 320 },
    { cat: 'Utilities', cap: 260 },
    { cat: 'Dining', cap: 220 },
    { cat: 'Health', cap: 200 },
    { cat: 'Fun', cap: 180 },
    { cat: 'Kids', cap: 200 },
  ],
  dues: [
    { id: 'd1', name: 'Rent', amount: 1450.00, due: '2026-11-01', paid: true, note: 'Landlord — bank transfer' },
    { id: 'd2', name: 'Electric — City Power', amount: 96.45, due: '2026-11-23', paid: true, note: 'Auto-pay' },
    { id: 'd3', name: 'Internet — FiberCo', amount: 59.00, due: '2026-11-18', paid: true, note: 'Auto-pay' },
    { id: 'd4', name: 'Water — City Water', amount: 41.20, due: '2026-11-06', paid: true, note: 'Auto-pay' },
    { id: 'd5', name: 'Car insurance', amount: 118.00, due: '2026-11-03', paid: true, note: 'Annual policy, monthly' },
    { id: 'd6', name: 'Phone — Maya + Tom', amount: 86.00, due: '2026-11-28', paid: false, note: 'Due Friday' },
    { id: 'd7', name: 'Gym — Family plan', amount: 54.00, due: '2026-11-29', paid: false, note: 'Due Saturday' },
    { id: 'd8', name: 'School lunches — Leo & June', amount: 120.00, due: '2026-12-01', paid: false, note: 'December, pay early' },
  ],
  aims: [
    { id: 'a1', name: 'Emergency fund', target: 5000, saved: 3250, note: '3 months of essentials' },
    { id: 'a2', name: 'Summer trip — Lake House', target: 1800, saved: 940, note: 'July 2027, one week' },
    { id: 'a3', name: 'Leo’s bike', target: 320, saved: 210, note: 'Birthday in March' },
    { id: 'a4', name: 'New washing machine', target: 650, saved: 120, note: 'Current one is 11 years old' },
  ],
};

const STORE_KEY = 'homeledger-v2';

function deepCopy(value) {
  return JSON.parse(JSON.stringify(value));
}

/** Read the household from localStorage, or start from the demo figures. */
export function readState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.entries)) return parsed;
    }
  } catch {
    // Broken or blocked storage: the demo figures are the fallback.
  }
  return deepCopy(DEMO);
}

export function writeState(state) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: the page still works for this visit.
  }
}

/** Throw away every change and bring back the demo household. */
export function restoreDemo() {
  const fresh = deepCopy(DEMO);
  writeState(fresh);
  return fresh;
}

/** $1,234.56, with a minus sign in front for money going out. */
export function fmt(amount) {
  const abs = Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return (amount < 0 ? '−$' : '$') + abs;
}

export function monthLabel(ym) {
  const [year, month] = ym.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

/** Money in, money out and money left for one month (YYYY-MM). */
export function monthTotals(state, ym) {
  let income = 0;
  let spent = 0;
  for (const entry of state.entries) {
    if (!entry.date.startsWith(ym)) continue;
    if (entry.amount > 0) income += entry.amount;
    else spent += Math.abs(entry.amount);
  }
  return { income, spent, left: income - spent };
}

/** How much went out per category in one month. */
export function spendPerCategory(state, ym) {
  const totals = {};
  for (const entry of state.entries) {
    if (entry.amount < 0 && entry.date.startsWith(ym)) {
      totals[entry.cat] = (totals[entry.cat] || 0) + Math.abs(entry.amount);
    }
  }
  return totals;
}

/** This month's entries, newest first. */
export function monthEntries(state, ym) {
  return state.entries
    .filter((entry) => entry.date.startsWith(ym))
    .sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return a.id < b.id ? 1 : -1;
    });
}
