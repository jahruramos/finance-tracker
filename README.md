# FinanzasApp

Single-page personal finance tracker. React 18 + Vite, no router, no TypeScript, no backend — all data lives in the browser's `localStorage`. Spanish language, Peruvian soles (`S/`).

## Getting started

```bash
npm install
npm run dev      # starts Vite dev server at http://localhost:5173/
```

## Commands

- `npm run dev` — start the dev server
- `npm run build` — production build to `dist/`
- `npm run preview` — preview the production build locally
- No lint, typecheck, or test scripts exist

## Features

- PIN-protected access with a security-question recovery flow
- Dashboard: balance overview, monthly spending limit, card carousel, upcoming payments, recent transactions
- Cards (débito/crédito) with running balances derived from transactions
- Transactions with categories, budgets per category with alert thresholds
- Recurring payments (Pagos) with due-date reminders
- Savings goals (Metas)
- Dark/light theme

See `AGENTS.md` for architecture notes aimed at contributors (human or agent) working in this codebase, and `docs/design-system.md` for the visual design system (typography, color, icons, layout conventions).

## Deploy

```bash
npm run build
```

Upload `dist/` to any static host (GitHub Pages, Vercel, Netlify, etc.). No build steps or env vars needed. SPA requires redirect rule: all paths → `/index.html`.

### GitHub Pages

Add to `vite.config.js`:

```js
base: "/<repo-name>/",
```

Then push `dist/` to `gh-pages` branch or use GitHub Actions.
