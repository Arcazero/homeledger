# HomeLedger — Household Budget Site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Arcazero/homeledger/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Arcazero/homeledger/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A household budget site that runs offline in the browser, on desktop and on a phone. It follows one invented household — Maya & Tom Alvarez, kids Leo (9) and June (6) — through November 2026 with real figures throughout: every control does what it says, and nothing is empty, broken or placeholder.

## What it does

- **Dashboard** — November income, spending and what's left, a spending-by-category chart, budgets to watch, upcoming bills and recent transactions.
- **Transactions** — add, search, filter by category and delete transactions; totals update everywhere at once.
- **Budgets** — a monthly cap per category with a progress bar; change a limit and it saves immediately.
- **Bills** — bills to pay and bills paid, with due dates, overdue warnings and mark-paid toggles; add new bills.
- **Goals** — savings goals with progress bars and add-savings forms; start new goals.
- **Reports** — spending by week (bar chart), where the money went (donut chart) and a full category breakdown.
- **Settings** — household name, members and monthly income plan; export the figures as JSON or reset to the demo household.

All data is stored in the browser's localStorage — nothing leaves the device, and the site makes no network request at all.

## How it works

`app/` holds the site as static files with no build step: `index.html`, `style.css`, and one JavaScript file per job — `data.js` (figures + storage), `views.js` (one page builder per section), `charts.js` (canvas bar and donut charts), `main.js` (hash router + event wiring). `main.ts` (Node 22, standard library only) hands the site in: it copies `app/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library.

```sh
node serve.ts            # serves app/ at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Screenshots

Real renders of the site in Chromium: `1-dashboard.jpg` (dashboard, desktop), `2-budgets.jpg` (budgets, desktop), `3-phone.jpg` (dashboard, phone 390×844).

---

<sub>Entered on [make.fun](https://make.fun/?ref=ackjrmv3&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
