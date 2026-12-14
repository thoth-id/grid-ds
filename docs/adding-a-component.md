# Grid design system: rules for adding a component

Paths below are relative to the repo root.

Grid is a hand-made React 18 component library published as one classic script (`window.Grid`). Read these first:
- `core/rules.md`: the design rules. Square everything (radius 0, only radio dots are round), 1px `line` borders shared between neighbours so screens read as a grid, neutral colours, `success`/`warning`/`danger` only to mean state, IBM Plex Sans/Mono, 120ms motion, no shadows except `--gds-shadow-pop` on floating layers, no glow, bounce or gradients.
- `react/shared/*.js`: the helpers every component can call, because all files are pasted inside one closure: `h` (React.createElement), `useState`, `useRef`, `useEffect`, `useId`, `React.*`, `cx`, `omit`, `pad`, `toISO`, `fromISO`, `sameDay`, `addDays`, `addMonths`, `clamp` (0..1), `norm` (`utils.js`), `Icon` (`h(Icon, {name})`, any Material Symbols Sharp name like 'download', 'mic', 'headphones', or the short names in `ICONS`; add any new name to the sorted `&icon_names=` list in `core/base.css`, or it renders as text), `useDismiss`, `useControlled(value, initial)` returning `[v, set]`, `useRoving` (`hooks.js`), `Field` (label/hint/error wrapper), `Menu`, `useT`, `useLocale`, `gridFmt` (`i18n.js`), and every component already written (`Button`, `IconButton`, `Badge`, `Popover`, `Sortable` and so on). Read how similar components are written and copy that style: ES5 `var`/`function`, `h(...)`, no JSX, no imports, no dependencies.
- `core/base.css` and `react/shared/*.css`: class naming (`gds-*`), tokens (`var(--gds-ink)`, `var(--gds-line)`, `var(--gds-surface)`, `var(--gds-space-3)`...), density variables (`--gds-h` control height, `--gds-fs` font size, `--gds-px` padding), `--gds-fast` and `--gds-ease`, focus style (2px solid `var(--gds-focus)`).
- `react/shared/*.d.ts`: type style. You may use its types (`IconName`, `Tone`, `FieldProps`...) and the ones of other components (`InputOption`, `ButtonProps`...), they end up in the same file.
- Example component docs: `react/components/Sortable/README.md` and `preview.html`, `react/components/Button/preview.html`.

## Where a component goes

A component folder sits directly under `react/components/`. Its group (Actions, Forms, Data...) is only the `group` of the `@dsCard` tag on preview line 1; it sets where the component is listed in the Claude Design export and `components.json`.

## Files you own (create only these; never edit generated files)
Everything of a component lives in `react/components/<Name>/`:
- `<Name>.js`: first line `// @exports Name1, Name2` (what goes on window.Grid; `Name: expression` exports another name). Prefix internal helpers with the component name to avoid clashes, e.g. `audioDb()`. A helper used by only this component stays in this file. A helper used by several related components goes in `react/shared/<group>.js` (a file named after the family, e.g. `react/shared/audio.js`). Code used across groups goes in `react/shared/` (ask first). Top-level `var` initializers run when the bundle loads, so they may only read vars from files pasted before them; `scripts/assemble.py` stops the build if one does not.
- `<Name>.css`: only this component's rules, in `gds-` classes. Include your own `@media (prefers-reduced-motion:reduce){...}` block for your transitions. Shared rules go in `react/shared/<group>.css`. CSS is pasted in a fixed order: `core/base.css`, `react/shared/` (the helpers in the order of `SHARED_ORDER` in `scripts/layout.py`, then the rest by name), then the components alphabetically by name. A rule that overrides another rule of the same specificity must come after it, so every override lives in the file of the component that owns the overridden selector, including its `@media (prefers-reduced-motion:reduce)` rules: put the `transition:none` of `.gds-knob-body` in `Knob.css`, never in the file of a neighbour. When a component has to override rules of another component (`.gds-combo-input` over `.gds-input`) or a container styles its children with `>*` (`.gds-toolbar>*+*`), start the file with a directive on its own first line:
  - `/* @after Input */` pastes the file right after `Input.css`.
  - `/* @last */` pastes the file after every other one (files with `@last` keep the normal order among themselves).
  `scripts/assemble.py` fails when an `@after` target does not exist. `scripts/layout.py` fails when a component folder holds a file that is not `<Name>.js`, `.css`, `.d.ts`, `preview.html` or `README.md`.
- `<Name>.d.ts`: exported props interfaces and `export declare function`. Explicit types, no `any`. Every name in `@exports` needs a declaration.
- `preview.html` and `README.md`. Preview line 1 is `<!-- @dsCard group="<Group>" height=<px> -->`, then the same skeleton as `react/components/Button/preview.html`. The height must fit the content with nothing clipped, including open popovers. Use realistic content in English (a Brazilian product is fine: R$ amounts, Portuguese names).
- A test in a suite of `react/tests/` (below).

A small companion that has no page of its own (like `CommandDialog` next to `Command`) can live in the folder of the component whose README documents it.

## Input variations
A variation of `Input` (`InputEmail`, `InputSelect`...) is its own folder and export, built with the helpers of `react/shared/input.js` and the types of `input.d.ts`. Its `.js` ends with `Input.Email = InputEmail;` (its folder name sorts after `Input`) and its `.d.ts` adds the member with `export interface InputNamespace { Email: typeof InputEmail }`.

A variation is also exported without the namespace (`InputEmail`), because `Input.Email` fails in Next.js Server Components; list both in the docs of the field and in `@exports`.

## Checking (required)
- `python3 -I scripts/check.py <suite>` (a file name in `react/tests/`, or `all`) and again with `--theme dark` (also `--density compact` once). It builds the whole bundle, renders the previews that the suite opens with `frame()` in headless Chrome, prints per-preview errors and the test results, and saves a screenshot. Look at every screenshot with the Read tool and fix what looks wrong. `--comp <Name>` renders only some previews, which is how to look at a component the suite does not open. `--react 19` loads React 19 instead of 18; the peer dependency is `react >=18`, so run the suite on both.
- A suite `react/tests/<suite>.test.js` registers one unit per topic: `window.__tests['name'] = async function () { ... return {...}; }` (start the file with `window.__tests = window.__tests || {};`). `frame('<Name>')` returns that preview's iframe window: query its document, dispatch `PointerEvent`/`KeyboardEvent`/`MouseEvent`, set input values with the native value setter plus an `input` event, `await new Promise(r => setTimeout(r, 50))` between steps, and return what you observed. Cover the main interactions and the keyboard path. The checker renders every preview a test opens with `frame()`. Add a new component's preview to a suite, or `check.py all` is the only run that shows it.
- `python3 -I scripts/verify.py` runs everything, including the screenshot comparison. A new preview has no baseline yet: add it with `python3 -I scripts/visual.py update --comp <Name>` and say so in the commit.
- If a run fails for a reason outside your files, report it instead of working around it.

## Quality bar
- Keyboard and screen reader support like Radix: correct roles, `aria-*`, labels, visible focus, Escape closes things.
- Pointer events (mouse, touch, pen), `touch-action` where you drag.
- Light and dark must both work (tokens only, no hard-coded colours).
- Every text goes through `t('<key>')` with a row in `react/shared/i18n.js` and the key in `react/shared/i18n.d.ts`.
- No comments a human wouldn't write, no debug logs, no em dashes or emojis anywhere.

## Report back (short)
Status (done, partial, blocked); the files you created; the last check output (errors and test JSON) for light and dark; what you did not verify; one suggested line for the "Choosing a component" list in `core/rules.md`.
