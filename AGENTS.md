# FinanzasApp

Single-page React app (no router, no TypeScript, no tests, no linter). Entire UI is in `src/App.jsx` (~1400 lines). Spanish language, Peruvian soles (`S/`).

## Commands

- `npm run dev` — start Vite dev server at `http://localhost:5173/`
- `npm run build` — output to `dist/`
- `npm run preview` — preview production build
- No lint, typecheck, or test scripts exist

## Key architecture

- **Persistence**: custom `usePersistState(key, initial)` hook reads/writes `localStorage`. All keys prefixed `fa_`.
- **Auth**: PIN-based with security-question recovery. Auth stage (`setup`/`locked`/`unlocked`/`recover`/`resetPin`) uses **in-memory `useState`**, not persisted. On page load, if a PIN exists (`fa_pin` in localStorage), the app starts locked. No event listeners needed.
- **Single entrypoint**: `src/main.jsx` → `src/App.jsx`
- **Charts**: recharts (`PieChart`, `BarChart`)
- **Themes**: dark/light toggle via `fa_dark` in localStorage, inline styles only (no CSS modules/css-in-js lib)
- **Fonts**: Chivo + PP Neue Montreal, self-hosted from `public/fonts/`, no CDN
- **Icons**: custom stroke SVGs for chrome/nav + self-hosted Material Symbols Outlined font for categories/payments + emoji for Metas/custom categories — see `docs/design-system.md` for the full icon system and layout conventions

## Deployment

- Netlify: `npm run build`, publish `dist/`, SPA redirects via `netlify.toml`
- No environment variables or build steps beyond `npm run build`

# Reglas de idioma
- Responder siempre en español.
- Los resúmenes generados por /compact deben estar en español.
- Los planes, auditorías y documentación también deben escribirse en español, salvo que se solicite lo contrario.