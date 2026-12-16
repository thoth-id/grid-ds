# Using Grid in a project

Files here are generated from `tokens.json` and `components/bundle.css`. Copy them into the project; don't edit the copies, regenerate them.

| File | What it is |
| --- | --- |
| `tokens.css` | Only the tokens as CSS variables, light and dark. |
| `grid.css` | Fonts, tokens and every `gds-*` component style. Use this or `tokens.css`, not both. |
| `tailwind.css` | Tailwind v4 theme: colours, type scale, square radius, `shadow-popover`, 4px spacing, `h-control-md`. |
| `tailwind.preset.js` | The same for Tailwind v3 (`presets: [require('./tailwind.preset.js')]`). |

## Setup

1. Global stylesheet: `@import "./grid.css";` (Tailwind v4: `@import "tailwindcss";` first, `@import "./tailwind.css";` after).
2. `<html data-gds-theme="light" data-gds-density="compact">`. Leave out `data-gds-density` for the Site variant, `comfortable` for touch apps.
3. Components: either load `components/bundle.js` (plain React 18 or 19 on `window.Grid`, with the `React` and `ReactDOM` globals loaded first) or rebuild them in the codebase on Radix primitives, keeping the `gds-*` classes so `grid.css` styles them.

## Tailwind classes

- Colours by token name: `bg-surface`, `text-ink-muted`, `border-line`, `text-danger`, `bg-success-bg`. The default palette is removed on purpose.
- Type: `text-body`, `text-label`, `text-caption`, `text-h1`, `text-display`, `font-mono` with `text-numeric`.
- Only `rounded-none` and `rounded-round` exist (the second only for radio dots); `rounded` and `shadow` from Tailwind are removed. The floating-layer shadow is `shadow-popover`.

## As an npm package

`python3 -I scripts/npm.py` writes `packages/react/dist/` (`@thoth-dev/grid-ds`, installed from GitHub for now): `index.js` is an ES module with named exports and `index.d.ts` has the typings. Import `@thoth-dev/grid-ds/grid.css` once, then `import { Button } from '@thoth-dev/grid-ds'`. See `packages/react/dist/README.md`.
