# Sales Dashboard

An original sales dashboard headlined by **£42,025** in total sales, written
from scratch in React 19 + TypeScript + Vite + Tailwind CSS v4. All code, copy,
and demo content in this project is original.

## Honest note on the source

This project was inspired by a Code & Chill Facebook reel titled
"Sales Dashboard Animation £42,025" (171k views). Only the reel's title was
visible — Facebook's login wall blocked watching the video itself — so this is
**not a frame-by-frame copy**. It is a faithful interpretation of that kind of
dashboard (a sales dashboard headlined by £42,025) rebuilt in a clean modern
house style, with the headline figure reproduced exactly as the title stated.

## What it does

- **Total sales £42,025** — live-computed from the 28 demo orders in
  `src/data/orders.ts` (their amounts sum to exactly 42,025; verified by
  script). Nothing headline is hard-coded.
- **Sales chart** — hand-drawn SVG bar chart with a Daily / Weekly toggle
  that genuinely re-aggregates the orders (14 daily bars, or 2 weekly bars).
- **Top products** — ranked by revenue, computed from the orders, with bars.
- **Recent orders table** — order id, customer, product, channel, amount,
  status (Pending / Paid / Shipped). Each order has a working **Advance**
  action (Pending → Paid → Shipped) that updates the table, the status-filter
  counts, and the stats live. Status changes persist in `localStorage`
  (`sales-dash-statuses`); a "Reset demo data" button restores the original
  statuses.
- **Sales by channel** — Online / In-store / Marketplace, with totals,
  percentages and bars, all computed from the orders.
- **Target progress** — progress toward a £50,000 target, computed from the
  £42,025 total: **84%**, with £7,975 to go, shown in the stats row and in
  the sidebar.
- **Team leaderboard** — four team members ranked by sales, computed from
  the orders.
- **Bilingual EN / عربي** — full language toggle (saved in `localStorage`
  under `sales-dash-lang`); switches the whole UI to Arabic with RTL layout.
  Currency is £ throughout, in both languages.

## Demo data

All orders, customers, products, team members and figures are **fictional
sample data** for a made-up shop ("Northwind Trading"), covering 13–26
November 2026. The footer labels the page as demo data, and status changes
are stored only in the visitor's own browser — nothing is sent anywhere.

## Run it

```bash
npm run build   # tsc + vite build -> dist/
npm run dev     # local dev server
npm run preview # serve the production build
```

## Tech

- React 19, TypeScript (strict), Vite 8
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Phosphor icons (`@phosphor-icons/react`)
- Hand-rolled JSON i18n (`src/i18n.ts`, `locales/en/common.json`,
  `locales/ar/common.json`) — no i18n library
