# HomeLedger — Household Budget Site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Arcazero/homeledger/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Arcazero/homeledger/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A budget site for a whole household that works offline in the browser, on a desktop and on a phone. It follows one invented family — Maya & Tom Alvarez, with kids Leo (9) and June (6) — through November 2026, with real figures all the way through: every button does what it says, and nothing is empty, broken or a placeholder.

## What you can do with it

- **Dashboard** — money in, money out and what's left for November, a spending-by-category chart, the budgets closest to their caps, bills still to pay and the latest transactions.
- **Transactions** — add a transaction, search it, filter by category, delete it; every total on the site updates at once.
- **Budgets** — one monthly cap per category with a progress bar; change a cap and it saves straight away.
- **Bills** — bills still to pay and bills already paid, with due dates, overdue and due-soon warnings, mark-paid toggles, and a form to add a bill.
- **Goals** — savings goals with progress bars and add-savings forms, plus a form to start a new goal.
- **Reports** — spending by week (bar chart), where the money went (ring chart) and a full breakdown by category.
- **Settings** — household name, members and monthly income plan; export the figures as JSON or reset to the demo family.

Everything is kept in the browser's localStorage — nothing leaves the device, and the site makes no network request at all.

## How it is put together

`app/` holds the site as static files with no build step: `index.html`, `styles.css`, and one JavaScript file per job — `store.js` (figures + storage), `pages.js` (one page builder per section), `draw.js` (canvas bar and ring charts), `app.js` (hash router + event wiring). `main.ts` (Node 22, standard library only) hands the site in: it copies `app/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library.

```sh
node serve.ts            # serves app/ at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Screenshots

Real renders of the site in Chromium: `1-dashboard.jpg` (dashboard, desktop), `2-budgets.jpg` (budgets, desktop), `3-phone.jpg` (dashboard, phone 390×844).

---

<sub>Entered on [make.fun](https://make.fun/?ref=ackjrmv3&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
