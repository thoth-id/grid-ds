---
name: grid-ui
description: Use when building or changing UI in a project that uses @thoth-dev/grid-ds (Grid design system), such as screens, forms, dashboards, tables, dialogs, settings pages, landing pages and mobile views, or when picking, styling or theming a Grid component, setting up Grid in a project, or reviewing UI for Grid rules. Covers the rules, component choice, setup and how to check the result.
---

# Grid UI

Grid is a square, quiet React design system. The package ships its own docs; read them instead of guessing component names or props.

## Before writing UI

1. Read `node_modules/@thoth-dev/grid-ds/llms.txt` (core rules and the list of components).
2. Read the "Choosing a component" section of `node_modules/@thoth-dev/grid-ds/docs/README.md` and pick components from it.
3. Open `node_modules/@thoth-dev/grid-ds/docs/components/<Name>.md` for every component you plan to use. It has the import, the props and do/don't notes.
4. Search `node_modules/@thoth-dev/grid-ds/components.json` before hand-building anything (a table, a date picker, a sheet). If a component exists, use it. For a whole page, read the matching `Template*` doc: templates are not exported, so build the page from the components they list.
5. For the density (Product, App, Site) read `docs/variants.md`.

`llms-full.txt` has everything in one file when you need to search it.

## Rules agents break most

- No rounded corners (`rounded-*`) and no shadows, except `shadow-popover` on floating layers. Only radio dots are round.
- No status colours (`info`, `success`, `warning`, `danger`) as decoration, and never as a large fill. Use them on badges, alerts, banners, validation and destructive actions, next to a word or icon.
- No gradients, no brand colours on controls, no coloured border on one side of a card.
- Use tokens or Grid's Tailwind classes (`bg-surface`, `text-ink-muted`, `border-line`). No raw hex values, no default Tailwind palette.
- Neighbours share borders: related buttons or inputs in `Group`, collections of cards, metrics or pads in `Group layout="grid"`. No gaps between them.
- One `primary` Button per view. `tone="danger"` only for actions that cannot be undone.
- Sentence case. No all-caps labels, no emoji.
- Font is IBM Plex Sans (Mono for codes and figures). Icons are Material Symbols Sharp names (`download`, `mic`).
- Brazilian products: wrap the app in `GridProvider` with `locale="pt-BR"` and `strings={strings.ptBR}`, and write your own UI text in Portuguese with correct accents.
- Every field is `Input` or a variation: `Input.Email`, `Input.Select`, `Input.Date`, `Input.Number`, `Input.Checkbox`... Never a plain `Input` with a `type`, and no `readOnly`: use `locked`. Values go through `value`, `defaultValue` and `onValueChange`; rare native attributes go in `nativeProps`.
- Brazilian fields use `Input.Mask` (`cpf`, `cnpj`, `cep`) and `Input.Tel`, not a plain `Input` with a hand-made mask. Masks of the app (a plate, a SKU) are registered once with `defineMasks`, passed as `GridProvider masks` and used by name in `Input.Mask`; a one-off pattern can be a string such as `"00/00/0000"`.
- Forms use `createForm(schema)`: `const f = createForm({...})`, then `f.Form`, `f.Input.X` with a `name` (nested with `f.Scope` and `f.List`), `f.Submit`, `f.Reset` and `f.Error`. Rules come from the field props (`required`, `min`, `maxLength`, `validate`) or the schema. Do not write your own validation state.
- The element that opens a layer is an `X.Trigger` part with the one element inside, never a `trigger` prop: `<Dialog><Dialog.Trigger><Button>Delete</Button></Dialog.Trigger>...</Dialog>`, the same for `Confirm`, `BottomSheet`, `ActionSheet`, `KeyboardShortcuts`, `Command`, `Anchor`, `Popover` (with `Popover.Content`) and `HoverCard` (with `HoverCard.Content`).
- Mount `GridProvider` once at the root: it draws `Toast.show('Saved')` and `await Confirm.ask({ title, description })` (`true` or `false`), which are called from any code with nothing to render. There is no `<Toaster />`.
- Layers open by themselves (`defaultOpen`). To control one pass `open` with `onOpen` and `onClose`, or use a ref (`ref.current.open()`, `ref.current.close()`). There is no `onOpenChange` and no `onDismiss`: `Banner`, `InstallPrompt` and `NotificationPrompt` use `onClose`.
- Sections are parts passed as children, in the order written, never slot props: `Card.Header` (with `Card.Title`, `Card.Description`, `Card.Actions`), `Card.Content`, `Card.Footer`. The same model applies to `Dialog` (also as a side panel with `side`; `dismissible={false}` blocks Esc, outside press and the close button) (`Header`, `Title`, `Description`, `Content`, `Footer`), `BottomSheet` (`Header`, `Title`, `Content`, `Footer`; `showClose` to hide the close button), `Alert` and `Banner` (`Title`, `Content`, `Actions`), `EmptyState` and `PageHeader` (`Title`, `Description`, `Actions`), `AppShell` (`Header`, `Footer`, `Search`, `Actions`, `Content`) and `Sidebar` (`Header`, `Footer`). In `Card.Header`, `Alert`, `Banner` and `PageHeader` the `Actions` part always ends the row; `EmptyState` renders it where written. Content always goes in `X.Content`. `Table`, `Command`, `Input.Combobox` and `Input.MultiSelect` take an `X.Empty` child for the "nothing found" text. Short accessible text (`label`) and list data (`items`, `sections`, `breadcrumb`) stay props. A part wrapped in your own component is not found.
- Next.js Server Components: `Input.X` and `Card.Footer` fail there, so import the prefixed export (`InputEmail`, `InputSelect`, `InputMask`, `CardFooter`, `DialogTitle`...).
- Density comes from `data-gds-density` on `<html>`. Do not size controls by hand; leave `size` unset unless matching a neighbour.
- On touch apps never mix in `control-sm`; keep inputs at 16px.

## Setup checklist

Skip what the project already has.

- `import '@thoth-dev/grid-ds/grid.css'` once at the app root (or `tokens.css` for tokens only).
- Tailwind v4: `@import "tailwind.css"` from the package after `grid.css`. Tailwind v3: the `tailwind.preset.js` preset.
- `<html data-gds-theme="light" data-gds-density="compact">`. `data-gds-theme` is `light` or `dark`. `data-gds-density` is `compact` (Product), `comfortable` (App) or absent (Site).
- Wrap the app in `GridProvider` (language and locale for dates, numbers and charts).
- Icons: `grid.css` loads the whole Material Symbols font. In production add `&icon_names=` with only the names used to the font URL.
- `Input.DateRange` checks the screen width in the browser, so on a phone its popover can differ from the server markup; that is the only SSR caveat.
- For an installable app, see "Install and notifications" in `node_modules/@thoth-dev/grid-ds/README.md`.

## Check the result

1. Run the app and open the screen you changed.
2. Look at light and dark, and at the density the screen targets (a phone width for App).
3. Use only the keyboard: Tab order, visible focus, Enter and Escape in dialogs and menus.
4. Look for rule breaks: round corners, shadows, status colour used as decoration, two primary buttons, a doubled border between neighbours.
5. If the project has Grid's repo scripts (`scripts/check.py`, `scripts/a11y.py`), run them. Otherwise review the list above by eye and note what you could not check.
