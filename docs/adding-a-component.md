# Grid design system: rules for adding a component

Paths below are relative to the repo root.

Grid is a hand-made React 18 component library written as ES modules, bundled by tsdown into the npm package and one classic script (`window.Grid`). Read these first:
- `shared/rules.md`: the design rules. Square everything (radius 0, only radio dots are round), 1px `line` borders shared between neighbours so screens read as a grid, neutral colours, `success`/`warning`/`danger` only to mean state, IBM Plex Sans/Mono, 120ms motion, no shadows except `--gds-shadow-pop` on floating layers, no glow, bounce or gradients.
- `packages/web/src/*.ts`: logic that needs no React, which components import: `cx`, `omit`, `pad`, `clamp` (0..1), `norm` (`utils.ts`), `toISO`, `fromISO`, `sameDay`, `addDays`, `addMonths` and the schedule math (`dates.ts`), `gridFmt` and the `STRINGS` table (`i18n.ts`), `ICONS` (`icons.ts`), masks, CPF/CNPJ, focus trap, keyboard roving, charts and audio math, and more, one file per domain. Put an algorithm, a parser, a formatter or a store that needs no React there (it may only import `packages/web/src/`), and keep the component file for rendering and hooks.
- `packages/react/src/shared/*.ts`: the React helpers components import: `h` (React.createElement), `useState`, `useRef`, `useEffect`, `useId`, `React`, `ReactDOM` (`react.ts`), `Icon` (`h(Icon, {name})`, any Material Symbols Sharp name like 'download', 'mic', 'headphones', or the short names in `ICONS`; add any new name to the sorted `&icon_names=` list in `packages/web/base.css`, or it renders as text), `useDismiss`, `useControlled(value, initial)` returning `[v, set]`, `useRoving`, `useOpen({ open, defaultOpen, onOpen, onClose })` and `useOpenHandle(ref, setOpen)` for anything that opens and closes (ADR 0009; export the component with `forwardRef<OpenHandle, Props>`) (`hooks.ts`), `useAnchor` and `usePlacement` for a layer that floats over the page (open state, Esc, outside press, focus return, flip near the window edge; `anchor.ts`), `Field` (label/hint/error wrapper), `Menu`, `useT`, `useLocale` (`i18n.ts`), and every component already written (`Button`, `IconButton`, `Badge`, `Popover`, `Sortable` and so on). Read how similar components are written and copy that style: import what you use from `packages/web/src/`, `packages/react/src/shared/` or another component's file, `h(...)`, no JSX, no runtime dependencies. Code style (ADR 0007): no semicolons, single quotes, braces on every `if`, props destructured in the body, no nested ternaries, lines of at most 120 characters; copy `packages/web/src/utils.ts`, `Button.ts` and `Table.ts`.
- `packages/web/base.css` and `packages/react/src/shared/*.css`: class naming (`gds-*`), tokens (`var(--gds-ink)`, `var(--gds-line)`, `var(--gds-surface)`, `var(--gds-space-3)`...), density variables (`--gds-h` control height, `--gds-fs` font size, `--gds-px` padding), `--gds-fast` and `--gds-ease`, focus style (2px solid `var(--gds-focus)`).
- Types: import them from the file that owns them (`IconName` from `packages/web/src/icons`, `Tone` from `packages/react/src/shared/types`, `FieldProps` from `packages/react/src/shared/field`, `InputOption` from `InputSelect`, `ButtonProps` from `Button`) with `import type`.
- Example component docs: `packages/react/src/components/Sortable/README.md` and `preview.html`, `packages/react/src/components/Button/preview.html`.

## Where a component goes

A component folder sits directly under `packages/react/src/components/`. Its group (Actions, Forms, Data...) is only the `group` of the `@dsCard` tag on preview line 1; it sets where the component is listed in the Claude Design export and `components.json`.

## Files you own (create only these; never edit generated files)
Everything of a component lives in `packages/react/src/components/<Name>/`:
- `<Name>.ts`: a strict TypeScript module. Export its props interfaces (`export interface NameProps`, doc comments on props that need them) and type the component with them (`function Name(p: NameProps): ReactElement`); explicit types, no `any`. It ends with `export { ... }` of what other files use. Add the public names to `packages/react/src/index.ts` (`export { Name1, Name2 } from './components/<Name>/<Name>';`, `Internal as Public` to export another name) and the public types (`export type { NameProps } from ...`); that list is the package API, its generated `index.d.ts` and `window.Grid`. Prefix internal helpers with the component name to avoid clashes, e.g. `audioDb()`. A helper used by only this component stays in this file. A helper used by several related components goes in `packages/react/src/shared/<group>.ts` (a file named after the family, e.g. `packages/react/src/shared/charts.ts`), or in `packages/web/src/` when it needs no React. Code used across groups goes in `packages/react/src/shared/` (ask first).
- `<Name>.css`: only this component's rules, in `gds-` classes. Include your own `@media (prefers-reduced-motion:reduce){...}` block for your transitions. Shared rules go in `packages/react/src/shared/<group>.css`. CSS is pasted in a fixed order: `packages/web/base.css`, `packages/react/src/shared/` (the helpers in the order of `SHARED_ORDER` in `scripts/layout.py`, then the rest by name), then the components alphabetically by name. A rule that overrides another rule of the same specificity must come after it, so every override lives in the file of the component that owns the overridden selector, including its `@media (prefers-reduced-motion:reduce)` rules: put the `transition:none` of `.gds-knob-body` in `Knob.css`, never in the file of a neighbour. When a component has to override rules of another component (`.gds-combo-input` over `.gds-input`) or a container styles its children with `>*` (`.gds-toolbar>*+*`), start the file with a directive on its own first line:
  - `/* @after Input */` pastes the file right after `Input.css`.
  - `/* @last */` pastes the file after every other one (files with `@last` keep the normal order among themselves).
  `scripts/assemble.py` fails when an `@after` target does not exist. `scripts/layout.py` fails when a component folder holds a file that is not `<Name>.ts`, `.tsx`, `.css`, `preview.html` or `README.md`.
- `preview.html` and `README.md`. Preview line 1 is `<!-- @dsCard group="<Group>" height=<px> -->`, then the same skeleton as `packages/react/src/components/Button/preview.html`. The height must fit the content with nothing clipped, including open popovers. Use realistic content in English (a Brazilian product is fine: R$ amounts, Portuguese names).
- A test in a suite of `packages/react/tests/` (below).

A small companion that has no page of its own (like `CommandDialog` next to `Command`) can live in the folder of the component whose README documents it.

## Input variations
A variation of `Input` (`InputEmail`, `InputSelect`...) is its own folder and export, built with the helpers and types of `packages/react/src/shared/input.ts`. Its file ends with `Input.Email = InputEmail;`, and `InputNamespace` in `Input.ts` lists the member (`Email: typeof InputEmail`, with an `import type`).

A variation is also exported without the namespace (`InputEmail`), because `Input.Email` fails in Next.js Server Components; list both in the docs of the field and in `packages/react/src/index.ts`.

## Naming
ADRs 0009 and 0010 in short. Check a new prop against them before inventing a name.
- `variant` is only the style (`primary`, `secondary`, `ghost`), `tone` is the colour meaning (`Tone`; actions take `neutral` or `danger`), `size` is the shared `Size` (`sm`, `md`, `lg`), `layout` is the shape of the component (InputFile `button` or `dropzone`, InstallPrompt `card` or `sheet`). Never mix two axes in one prop.
- A callback that reports a new value of a prop is `on<Prop>Change`: `value` and `onValueChange`, `pressed` and `onPressedChange`, `page` and `onPageChange`. Never `onChange(value)`. Menubar and NavigationMenu items take a `value` id and use `value`, `defaultValue` and `onValueChange`, not an index.
- Things that open and close use `useOpen`: `defaultOpen`, or `open` with `onOpen` and `onClose`, plus a ref with `open()` and `close()`. No `onOpenChange`, no `onDismiss`.
- `onSelect(item)` picks an item (a menu item, a notification, a calendar event). `on<Place>Click` acts on a place, not an item: `onDayClick`, `onSlotClick`, `onStepClick`.
- A boolean that toggles a part is `showX` (`showClose`). "At most N" is `max<Things>` (`maxItems`, `maxFiles`).
- Sections are parts passed as children (`X.Header`, `X.Title`, `X.Description`, `X.Actions`, `X.Content`, `X.Footer`, `X.Empty`), each with a flat export (`CardFooter`), not slot props. Props stay for short accessible text (`label`), list data (`items`, `menus`) and behaviour. For the sides use `X.Leading` and `X.Trailing`, never left or right.

## Checking (required)
- `python3 -I scripts/check.py <suite>` (a file name in `packages/react/tests/`, or `all`) and again with `--theme dark` (also `--density compact` once). It builds the whole bundle, renders the previews that the suite opens with `frame()` in headless Chrome, prints per-preview errors and the test results, and saves a screenshot. Look at every screenshot with the Read tool and fix what looks wrong. `--comp <Name>` renders only some previews, which is how to look at a component the suite does not open. `--react 19` loads React 19 instead of 18; the peer dependency is `react >=18`, so run the suite on both.
- A suite `packages/react/tests/<suite>.test.js` registers one unit per topic: `window.__tests['name'] = async function () { ... return {...}; }` (start the file with `window.__tests = window.__tests || {};`). `frame('<Name>')` returns that preview's iframe window: query its document, dispatch `PointerEvent`/`KeyboardEvent`/`MouseEvent`, set input values with the native value setter plus an `input` event, `await new Promise(r => setTimeout(r, 50))` between steps, and return what you observed. Cover the main interactions and the keyboard path. The checker renders every preview a test opens with `frame()`. Add a new component's preview to a suite, or `check.py all` is the only run that shows it.
- `python3 -I scripts/verify.py` runs everything, except the visual comparison, which is on demand: `python3 -I scripts/visual.py --comp <Name>` renders `main` and your tree and writes the differences to `harness/visual/diff/`. A new preview is listed as new; a changed one must differ only where you meant it to.
- If a run fails for a reason outside your files, report it instead of working around it.

## Quality bar
- Keyboard and screen reader support like Radix: correct roles, `aria-*`, labels, visible focus, Escape closes things.
- Pointer events (mouse, touch, pen), `touch-action` where you drag.
- Light and dark must both work (tokens only, no hard-coded colours).
- Every text goes through `t('<key>')` with a row in `packages/web/src/i18n.ts` (`GridStringKey` comes from it, so a missing row is a type error).
- No comments a human wouldn't write, no debug logs, no em dashes or emojis anywhere.

## Report back (short)
Status (done, partial, blocked); the files you created; the last check output (errors and test JSON) for light and dark; what you did not verify; one suggested line for the "Choosing a component" list in `shared/rules.md`.
