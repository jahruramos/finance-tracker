# Design System

Visual conventions for `src/App.jsx`. This app has no CSS framework and no CSS-in-JS library — every element is styled with inline `style={{...}}` objects, so consistency has to be maintained by convention rather than shared classes/tokens.

## Typography

Two self-hosted font families, loaded via `@font-face` in `index.html` from `public/fonts/` (no Google Fonts CDN — the app is offline-first).

- **Chivo** (`FONT_DISPLAY` constant, weights 400/600) — used for large/emphasis text only: the balance number, card saldo number, the "Hola, {name}!" greeting, section headings, and the "Tu límite mensual" total. Applied with `letterSpacing:"-0.02em"` for a tighter, more deliberate look at large sizes.
- **PP Neue Montreal** (`FONT_BODY` constant, weights 400/500) — the default body font, applied at the app root (`src/App.jsx`, the outermost styled `<div>`) and inherited everywhere else: labels, list rows, buttons, category text.
- A subtle app-wide `letterSpacing:"-0.01em"` is set at the root for body text. Elements displaying short numeric strings (dates, currency amounts) should also set `fontVariantNumeric:"normal"` — the root does **not** use `tabular-nums`, since it visibly over-spaces short digit runs like a 4-digit year or a 2-digit currency amount.

## Color

No design tokens file — colors are computed per-render into a `theme` object (see `App()` in `src/App.jsx`) from a `dark` boolean, then threaded through props. Light theme uses a warm off-white background (`#f5f5f0`), near-black text, white surfaces; dark theme inverts to near-black background/white text. `success`/`danger`/`warning` map to green/red/amber in both themes.

## Flat design — no shadows, no gradients

By explicit design decision, this app avoids `boxShadow` and `linear-gradient` everywhere in the UI (the one exception is the PIN lock screen's avatar circle, which predates this convention and is out of scope for the Dashboard redesign). Elevation and separation between surfaces is communicated with a 0.5–1px `border` instead. When adding new UI, prefer a border over a shadow, and a flat theme color over a gradient.

## Icon system

All icons render through a single `Icon({name, size, color})` component in `src/App.jsx`. Three tiers, by design intent:

1. **Custom stroke icons** (menu, lock, moon/sun, card, calendar, home, list, target, star, plus, more, bell, alertTriangle, check, edit, trash, trophy, unlock, backspace, arrowUpRight, arrowDownLeft) — hand-drawn 24×24 viewBox SVGs with `stroke`/`strokeWidth`, used for chrome: header buttons, bottom nav, quick actions. This is the app's own icon language; keep new nav/chrome icons in this same stroke style rather than mixing in the font-icon set below.
2. **Material Symbols Outlined** (self-hosted variable font, `public/fonts/material-symbols/material-symbols-outlined.woff2`, weight 200) — used for category and payment icons (`DEFAULT_CATS[].icon`, pago `.icon` fields), rendered as `<span className="material-symbols-outlined">{ligature_name}</span>`. The `MATERIAL_ICONS` map in `src/App.jsx` translates internal icon-name keys (e.g. `"directionsCar"`) to the font's ligature text (e.g. `"directions_car"`). Category/payment icon **pickers** (in the "Nuevo pago"/edit-pago forms) render the same way — see `PAGO_EMOJIS` in `src/App.jsx`, which despite the name now holds Material Symbols keys, not emoji.
3. **Emoji** — still used for Metas de ahorro (savings goals) and the free-form "create a custom category" picker (`EMOJIS` in `src/App.jsx`). These are open-ended personalization pickers where emoji variety is a feature, not a gap. `Icon()` falls back to rendering the raw string as text for any `name` it doesn't recognize as a stroke icon or a `MATERIAL_ICONS` key — this is what makes emoji values (old or new) still render instead of going blank.

**Migration note:** `DEFAULT_CATS`'s 8 built-in categories are auto-reconciled to the current icon on every app load (see the `useEffect` right after `usePersistState("fa_cats", ...)` in `App()`) — so a browser that already has these categories saved in `localStorage` from before an icon change will still pick up the new icon. There is no equivalent auto-migration for individual Pagos' icons (no stable "default" to reconcile against); a payment created before an icon-system change keeps showing whatever it was created with (emoji, if that old) until edited.

## Dashboard layout order

Top to bottom: header (menu / lock / theme toggle / avatar) → greeting + date → Balance Total hero (flat, no card/border) → Tu límite mensual (a progress bar over the sum of category budgets, hidden if no budgets are set; green `<50%`, yellow `50–89%`, red `>=90%` of budget used) → Tus tarjetas (card carousel, with an add-card button) → quick actions (Ingreso / Gasto / Tarjeta / Pago) → Metas de ahorro (if any) → Gastos por categoría (if any) → Pagos → Últimos movimientos.
