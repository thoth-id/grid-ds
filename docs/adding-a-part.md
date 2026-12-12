# Grid design system: rules for adding a part

Paths below are relative to the repo root.

Grid is a hand-made React 18 component library published as one classic script (`window.Grid`). Read these first:
- `project/README.md`: the design rules. Square everything (radius 0, only radio dots are round), 1px `line` borders shared between neighbours so screens read as a grid, neutral colours, `success`/`warning`/`danger` only to mean state, IBM Plex Sans/Mono, 120ms motion, no shadows except `--gds-shadow-pop` on floating layers, no glow, bounce or gradients.
- `src/base.js`: the existing library. Your code is pasted inside its closure, so you can call its helpers directly: `h` (React.createElement), `useState`, `useRef`, `useEffect`, `useId`, `React.*`, `cx`, `omit`, `pad`, `toISO`, `fromISO`, `sameDay`, `addDays`, `addMonths`, `clamp` (0..1), `norm`, `Icon` (`h(Icon, {name})`, any Material Symbols Sharp name like 'download', 'mic', 'headphones', or the short names in ICONS; add any new name to the sorted `&icon_names=` list in `src/base.css`, or it renders as text), `useDismiss`, `useControlled(value, initial)` returning `[v, set]`, `Field` (label/hint/error wrapper), `useRoving`, `Menu`, `checkBox`, and every component (`Button`, `IconButton`, `Badge`, `Popover`, `CalendarBox`, `Sortable` and so on). Read how similar components are written and copy that style: ES5 `var`/`function`, `h(...)`, no JSX, no imports, no dependencies.
- `src/base.css`: class naming (`g-*`), tokens (`var(--gds-ink)`, `var(--gds-line)`, `var(--gds-surface)`, `var(--gds-space-3)`...), density variables (`--gds-h` control height, `--gds-fs` font size, `--gds-px` padding), `--gds-fast` and `--gds-ease`, focus style (2px solid `var(--gds-focus)`).
- `src/base.d.ts`: type style. You may use its types (`IconName`, `Tone`, `FieldProps`, `RowId`, `ButtonProps`...), they end up in the same file.
- Example component docs: `project/components/Sortable/README.md` and `preview.html`, `Button/preview.html`.

## Files you own (create only these; never edit base files, other parts or `bundle.*`)
- `src/parts/<part>.js`: first line `// @exports Name1, Name2` (what goes on window.Grid). Prefix internal helpers with your part name to avoid clashes, e.g. `audioDb()`.
- `src/parts/<part>.css`: include your own `@media (prefers-reduced-motion:reduce){...}` block for your transitions.
- `src/parts/<part>.d.ts`: exported props interfaces and `export declare function`. Explicit types, no `any`.
- `project/components/<Name>/preview.html` and `README.md` for each exported component. Preview line 1 is `<!-- @dsCard group="<Group>" height=<px> -->`, then the same skeleton as `Button/preview.html`. The height must fit the content with nothing clipped, including open popovers. Use realistic content in English (a Brazilian product is fine: R$ amounts, Portuguese names).
- `src/tests/<part>.js`: a test for the checker (below).

## Checking (required)
- `python3 -I scripts/check.py <part>` and again with `--theme dark` (also `--density compact` once). It builds base + your part, renders your previews in headless Chrome, prints per-preview errors and your test result, and saves a screenshot. Look at every screenshot with the Read tool and fix what looks wrong.
- `src/tests/<part>.js` defines `window.__test = async function () { ... return {...}; }`. `frame('<Name>')` returns that preview's iframe window: query its document, dispatch `PointerEvent`/`KeyboardEvent`/`MouseEvent`, set input values with the native value setter plus an `input` event, `await new Promise(r => setTimeout(r, 50))` between steps, and return what you observed. Cover the main interactions and the keyboard path.
- If a run fails for a reason outside your files, report it instead of working around it.

## Quality bar
- Keyboard and screen reader support like Radix: correct roles, `aria-*`, labels, visible focus, Escape closes things.
- Pointer events (mouse, touch, pen), `touch-action` where you drag.
- Light and dark must both work (tokens only, no hard-coded colours).
- No comments a human wouldn't write, no debug logs, no em dashes or emojis anywhere.

## Report back (short)
Status (done, partial, blocked); the files you created; the last check output (errors and test JSON) for light and dark; what you did not verify; one suggested line for the "Choosing a component" list in the root README.
