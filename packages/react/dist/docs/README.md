# Grid design rules

Grid is a quiet, square system for product dashboards, mobile apps and marketing sites. Neutral surfaces carry almost everything; colour appears only when something needs attention.

## Principles

- Square by default. Every control, card, popover and badge uses `radius-none`. Only radio dots use `radius-round`, because round is what tells a radio from a checkbox, and the record mark stays a circle because a square means stop.
- Borders, not shadows. Separate things with a 1px `line`. Neighbours share that line, so a screen reads as one grid. The only drop shadow is `shadow-pop`, on floating layers. A 1px or 2px inset `box-shadow` is allowed as a focus ring or an underline (Input, Tabs, Calendar, NavigationMenu, FlowGraph).
- Neutral first. Build screens from `bg`, `surface`, `line` and `ink`. The primary action is `ink` itself, not a brand hue.
- Colour means state. `info`, `success`, `warning` and `danger` appear only on badges, alerts, banners, validation and destructive actions, never as decoration, and always next to a word or an icon.
- Quiet motion. Colour and position changes take 120ms. Nothing bounces, grows or glows.

## Color

- Page on `bg`. Panels, table headers and card footers on `surface`.
- Hover with `surface-hover`, pressed with `surface-pressed`.
- `line` for dividers and shared grid edges. `line-strong` for the outline of anything you type in, check or press; it holds 3:1 on `bg` and `surface`.
- Text in `ink`, secondary text in `ink-muted`, placeholders and disabled text in `ink-subtle`.
- Primary buttons, checked boxes, on switches, pressed toggles and selected days use `primary` with `on-primary` on top. On or selected is a solid `primary` fill, never a line: only focus draws a line. A filled on item goes to `primary-hover` on hover, and two neighbouring ones keep a 1px `bg` divider.
- Status text and icons in `info`, `success`, `warning` or `danger`, on their tints `info-bg`, `success-bg`, `warning-bg`, `danger-bg`. `info` is for neutral news (a new feature, a scheduled maintenance), never for links or decoration. Never fill a large area with a status colour; the one exception is a `primary` Button with `tone="danger"` for an action that cannot be undone. Actions take only `tone` `neutral` or `danger`.
- Focus is a solid 2px `focus` ring drawn inside the focused element, over its border, with 1px of `bg` inside the ring so it stays visible on a fill. Checkbox, radio and switch put it on their row (box and label), and so does the grip of a `Sortable` or `Kanban` item. In a collection that shares borders (`TilePicker`, `Input.Radio` and `Input.Checkbox` with `layout="cells"`, `Kanban`, `List`, `Sortable`), the ring also covers the lines the cell shares with its neighbours, so no grey line shows outside it. A ring never sits outside the element (ADR 0018).

## Type

- One family: IBM Plex Sans (400, 500, 600) from Google Fonts. IBM Plex Mono for times, codes and columns of figures (`numeric`).
- UI text is `body`. Field labels are `label`. Hints and metadata are `caption` in `ink-muted`.
- Headings change weight more than size: `h3` for card titles, `h2` for sections, `h1` for the page title. `display` only on marketing pages.
- Sentence case everywhere. No all-caps labels and no letter-spaced eyebrows.
- Figures in tables and pickers use `font-variant-numeric: tabular-nums`.

## Spacing and size

- 4px base, `space-1` to `space-16`. Card padding `space-4`, gap between fields `space-4`, between sections `space-8`.
- Controls share one height per density: `control-sm`, `control-md`, `control-lg`. A button next to an input always has the same height.

## Grid and borders

- Put related buttons or inputs in `Group`: neighbours overlap by 1px, so there is one line between them, not two.
- Put collections of cards, metrics or pads in `Group layout="grid"`: one shared `line` between cells instead of gaps.
- Options, list rows, calendar days and time slots are cells split by `line`.
- Never put a coloured border on one side of a card.
- Avatars are square too. The only round shape is the radio dot.
- No gradients. The exceptions are functional: the colour area and hue strip in `Input.Color` and the hard-stop fill of the `Input.Slider` track. Also functional: the thumb of `Input.Color` keeps a white border with a thin 1px outline ring (`box-shadow:0 0 0 1px`, no blur) so it reads on any colour.

## Choosing a component

- One choice: 2 to 5 options `Input.Radio` or `SegmentedControl` (view switch), up to about 12 `Input.Select` (`native` on phones), more `Input.Combobox`. Options that need a description: `Input.Radio` with `layout="cells"`.
- Several choices: `Input.Checkbox` with `options` (`layout="cells"` when the options need a description), `ToggleGroup` for filters. A single on/off box is `Input.Checkbox` without `options`.
- On/off that applies now: `Input.Switch`; a pressed state in a toolbar: `Toggle`. Approximate number: `Input.Slider`.
- Input variations for choices (same props as `Input`): `Input.Radio` (2 to 5 options; `layout="cells"` for cards with a description), `Input.Select` (up to about 12; `native` for the system picker), `Input.Combobox` (search), `Input.MultiSelect` (tags), `Input.Checkbox` (one box, where `null` is the "some" dash, or a group with `options`), `Input.Switch` (applies now) and `Input.Slider` (approximate number).
- Text fields: `Input` is plain text; `Input.Email`, `Input.Password`, `Input.Search`, `Input.Tel`, `Input.Url` and `Input.TextArea` add their own keyboard, button or check. `CodeEditor` is the field for code or config text (mono, line numbers, Tab indents, optional colouring from your highlighter): use `Input.TextArea` for prose, `CodeEditor` to edit code, and `CodeBlock` to only show it. Every field takes `size`, `required`, `disabled` and `locked` (value fixed but focusable and copyable, no edit border; never `readOnly`).
- Numbers and sets: `Input.Number` for quantities and money with steps, `Input.MultiSelect` for several values from a list (tags).
- Files: `Input.File` (one `File` or a `File[]` with `multiple`) to pick or drop files (`accept` is an array such as `['.pdf', 'image/*']`), `Input.Photo` to take a photo with the device camera (a `File` value, with its own preview, retake and camera switch), `DownloadButton` to save one with progress and a retry.
- Dates and codes: `Input.Date` in forms, `Input.DateRange` for periods with presets, `Calendar` always visible, `Input.Time`, `Input.Color` for user colours, `InputOTP` (`Input.OTP`) for verification codes. Units and currency: `Input` with `prefix` or `suffix`.
- Brazilian fields: `Input.Mask` with `cpf`, `cnpj` (also the alphanumeric CNPJ) or `cep`, and `Input.Tel`, format while typing and check digits; `Input.Mask` also takes masks the app registers with `defineMasks` and `GridProvider masks`, or a one-off string, for any other fixed pattern. `isCpf`, `isCnpj` and the `format*` helpers work outside forms.
- Whole forms: `createForm(schema)` returns `Form`, `Input` (every variation), `Scope`, `List`, `Submit`, `Reset` and `Error` typed from the schema (an object, JSON or a Standard Schema such as zod). An `Input.X` with a `name` registers itself in the `Form`, values submit nested like the API JSON, and typing re-renders only that field. Rules come from the field props (`required`, `min`, `max`, `minLength`, `maxLength`, async `validate`) or the schema; `useField(name)` binds a custom widget. Errors show on blur after a change and on submit, the first invalid field takes focus, and 3 or more errors get a linked summary.
- Triggers: `Pad` in a `Group layout="grid"` for soundboards, scene launchers and shortcut grids (key cap, duration, playing progress), `HoldButton` for push-to-talk and hold to record (tap to latch, hold for momentary). Pictures to choose from (windows, sources, icons): `TilePicker`.
- People: `Avatar` for a person or team (initials when there is no picture), in a `List` row or next to a name.
- Icon-only actions: `IconButton` with an `aria-label`, in a toolbar or a `Group`; wrap it in `Tooltip` when the icon is not obvious.
- Actions: one `primary` `Button` (`block` for full-width stacked actions on phones); more actions in a `Menu` (`Menu.Trigger` and `Menu.Content`); the same actions on right-click by spreading `menuContextProps(ref)` on the element and rendering a `Menu` with that ref; every page and action in `Command` (a modal that opens with `hotkey="k"`, Cmd+K, or `Command.Trigger`; `inline` puts it in the page), and the keys that run them in `KeyboardShortcuts` (a `Dialog` that opens with `?`). Declare the keys once with `defineShortcuts` and bind them with `useShortcuts` (React), never with your own `keydown` listener: it keeps single-key shortcuts (`G D`, `N`, `?`) from running while the user types or works in a form, reports two shortcuts on the same key in development, and feeds the list of `KeyboardShortcuts`.
- Open and close: every layer (`Dialog`, `Confirm`, `BottomSheet`, `ActionSheet`, `Anchor`, `Popover`, `Menu`, `Tooltip`, `HoverCard`, `Command`, `KeyboardShortcuts`, `NotificationCenter`) and every picker input opens by itself (`defaultOpen` starts it open). To keep the state in your app pass `open` with `onOpen` and `onClose`, which report what the user asked for (click, Esc, outside click, timers, a choice) and never fire when `open` changes from outside. The element that opens a layer is a part, `X.Trigger` with the one element inside (`Dialog.Trigger`, `Confirm.Trigger`, `BottomSheet.Trigger`, `ActionSheet.Trigger`, `KeyboardShortcuts.Trigger`, `Command.Trigger`, `Anchor.Trigger`, `Popover.Trigger`, `HoverCard.Trigger`, `Menu.Trigger`), never a `trigger` prop; its own `onClick` still runs and `preventDefault()` keeps the layer closed (`HoverCard` opens on hover and focus instead). To open one from code use a ref: `ref.current.open()` and `ref.current.close()` (the `OpenHandle` type). Picker inputs keep their `ref` on the field, so they take `open` but have no handle. There is no `onOpenChange`; `Banner`, `InstallPrompt` and `NotificationPrompt` report their close button with `onClose`.
- Layers: `Tooltip` names a control, `HoverCard` previews a person or link on hover (never essential information), `Popover` holds a small task, `Anchor` is the unstyled base to build your own floating panel (a swatch picker, a mention list) with the open state, Esc, outside press, focus return and flip near the edge of the screen, `Dialog` blocks the page for a decision (`dismissible={false}` when Esc, a press outside and the close button must not close it), `Dialog side="right"` or `"left"` slides in a panel for filters and details, `Confirm` confirms a destructive action (not dismissible, focus on Cancel, announced as `alertdialog`; from code `await Confirm.ask({...})`, and `Confirm.alert({...})` for a message with one button), `BottomSheet` is the phone version with a drag handle and snap points and `ActionSheet` a short list of actions with Cancel; every modal layer makes the rest of the page `inert` while it is open. Every floating panel (menus, pickers, `Popover`, `HoverCard`, `NotificationCenter`, `Anchor`) opens on the opposite side and shifts along the edge when it does not fit in the window.
- Sections: a container takes its sections as parts passed as children, in the order written: `Card`, `Dialog`, `BottomSheet`, `Alert`, `Banner`, `EmptyState`, `PageHeader`, `AppShell` and `Sidebar` (`Card.Header` with `Card.Title`, `Card.Description` and `Card.Actions`, then `Card.Content` and `Card.Footer`). `Actions` always ends the row in `Card.Header`, `Alert`, `Banner` and `PageHeader` (`EmptyState` renders it where written), and the AppShell, Sidebar and BottomSheet header parts keep their fixed place. Content always goes in `X.Content`; loose children are not content. Every part also has a flat export (`CardFooter`), which Next.js Server Components need. A part wrapped in your own component is not found, because parts are matched by type. `Table`, `Command`, `Input.Combobox`, `Input.MultiSelect` and `ChatThread` take `X.Empty` for the text shown when nothing matches. `Dialog` and `BottomSheet` are named by their `X.Title`; `label` is the fallback name.
- Navigation: `AppShell` for the frame (`AppShell.Aside` for a side column, `AppShell.TabBar` to swap the sidebar for a bottom `TabBar` on phones), `PageHeader` at the top of each page, `Stepper` for multi-step flows, `Sidebar` for the app, `Tabs` within a page, `Breadcrumb` for depth, `Pagination` under long tables. With a client router set `linkComponent` on `GridProvider` (React), so the links of `Sidebar`, `AppShell`, `TabBar`, `Breadcrumb` and `List` use it. A `Sidebar` or `AppShell` that needs room collapses to an icon rail (`collapsed`, `showCollapseToggle`): give every item an `icon`; the app stores the state.
- Mobile (App variant): `TabBar` for the 3 to 5 main destinations, `AppBar` with back, title and up to two actions, `BottomSheet` for a task that slides up with snap points, `ActionSheet` for a short list of actions with Cancel. Start from `TemplateMobile`.
- Install and notifications: `InstallPrompt` (Install button on Android and desktop, Share steps on iPhone), `NotificationPrompt` (explains first, then asks the browser on click), `Grid.pwa` helpers for the service worker and push (the app provides its own manifest and `/sw.js`). In-app: `NotificationBell` and `NotificationCenter` (popover on wide screens, sheet on phones).
- Status: `Badge` in lists and tables, `Alert` for the page, `Toast.show()` for results of actions (drawn by `GridProvider`), `Progress` for a task, `Spinner` for a short wait, `Skeleton` while content loads, `EmptyState` when there is nothing yet, `Banner` for a notice across the whole page.
- Data: `Sortable` to reorder by drag (lists, grids, rows), `Kanban` to move cards between status columns, `FlowGraph` for routing between groups (inputs to channels to outputs), `Table` to compare, sort and select records (with `TableToolbar` for search and bulk actions, resizable columns, a sticky header and `virtual` rows for thousands), `DataList` for one record, `List` for people, settings and mobile rows (`List.Actions` for a second action on a clickable row), `Card` in a `Group layout="grid"` for summaries.
- More data: `Stat` for a metric whose delta colour means good or bad (not up or down), `Timeline` for activity and order history, `CodeBlock` for code with a copy button, `LogView` for a streaming log (follow-tail, level filter; `Table` for records you sort or select, `Timeline` for a few titled events), `ChatThread` with `ChatMessage` and `ChatComposer` for conversations (`ChatThread.Footer` for a typing indicator, status or suggestions after the last message, `ChatThread.Empty` for the empty state, `maxWidth` for a centered column in wide layouts).
- Scheduling: `WeekView` and `DayView` for a time grid (DayView with one column per professional or room) with drag to create, move and resize, `MonthView` with "+N more", `Agenda` for phones, `ScheduleToolbar` for Today, previous/next and the view switch.
- Payments: `PixPayment` charges with Pix (QR code, copia e cola, countdown, status), `pixPayload` builds the code, `QrCode` draws any short text.
- Audio: `Meter` for live levels, `Knob` for gain and pan, `Fader` for volume (in dB, or `unit="percent"` for a send level), `ChannelStrip` side by side as a mixer, `Spectrum` for frequency, `Waveform` to seek and select in a recording, `Transport` for play and record, `XYPad` for pan and send together, `SendMatrix` to route sources (rows) to mixes (columns) with a level and an on/off per cell.
- Pages: start from `TemplateLogin`, `TemplateDashboard`, `TemplateTablePage` or `TemplateSettings` (Product), or `TemplateLanding` (Site), or `TemplateMobile` (App). Also `TemplateCheckout` (Pix, card, boleto), `TemplatePricing` (Site), `TemplateOnboarding` and `TemplateError` (404, 500, maintenance).
- Structure: `Resizable` for panels the user sizes (editors, inspectors), `Tree` for files and nested data, `Menubar` for File/Edit app menus, `NavigationMenu` for site headers with link panels, `Toolbar` for a row of related controls with one tab stop.
- Layout: `Accordion` for FAQs and optional sections, `Carousel` on sites, `Separator` between groups.
- Rendered rich text (markdown, CMS HTML, MDX output from your own parser): wrap it in `Prose` (`sm` in chat bubbles and side panels, `lg` on article pages), never style each element by hand. UI text and one-off headings use the Typography classes below.
- Text: the `gds-h1` to `gds-h3`, `gds-text`, `gds-link`, `gds-code`, `gds-pre`, `gds-kbd` and `gds-quote` classes (see Typography). `gds-scroll` gives a scroll box thin square scrollbars.
- Charts: `Sparkline` for a trend inside a card or row, `BarChart` to compare categories (grouped or horizontal), `LineChart` for change over time. The main series is `ink`, the others `ink-muted` and dashed, gridlines `line`, and status colours only for `thresholds`.

## Iconography

- Use Material Symbols Sharp, filled (FILL 1, weight 400, grade 0, optical size 20), from Google Fonts. Sharp keeps corners square; filled shapes read clearly at 16 to 20px.
- Icons take the text colour, `ink` or `ink-muted`. Status colours only inside status components.
- 16px inside controls, 20px in navigation. No emoji.
- `Icon` and every `icon` prop take any Material Symbols name (`download`, `mic`, `headphones`). The short names from the first release (`caret`, `calendar`, `settings` and so on) still work. `Icon` is exported (`<Icon name="download" size={20} />`, hidden from assistive tech), with `iconNames` (the short names and the names in the font list) and the `IconName` type, which autocompletes those names and still accepts any string. Both are generated from `packages/web/base.css`.
- `components/bundle.css` (design export) loads only the icons Grid itself uses (8 KB instead of 390 KB); add names to its `&icon_names=` list to use others. `package/grid.css` (design export) and `grid.css` (npm) load the whole font; in production, add `&icon_names=` there too.

## Motion

- 120ms, `cubic-bezier(.2,0,0,1)`, for colour, border and the switch thumb. Popovers fade in over 120ms with a 2px drop.
- No springs, scaling or shimmer. Transitions turn off under `prefers-reduced-motion`; loaders keep animating, slower and without travel: the spinner steps at a third of the speed and an indeterminate progress bar pulses in place, because they carry meaning.

## Content

- Short, plain labels: "Save", "Delete project", "Pick a date".
- Buttons say what happens. Errors say what to do: "Enter a date after today".
- UI text stays in the product's language. Built-in texts and the default `locale` come from `GridProvider` (see Language); texts you pass as children or props are yours to translate.

## Using it

- In the design export, start a new project from `package/`: `grid.css` (fonts, tokens and component styles) and a Tailwind v4 theme (`tailwind.css`) or v3 preset (`tailwind.preset.js`). See `package/README.md`. From npm, the same files sit at the package root: `grid.css`, `tokens.css`, `tailwind.css` and `tailwind.preset.cjs` (imported as `@thoth-dev/grid-ds/tailwind.preset.js`).
- Otherwise, in the design export, load `package/tokens.css`, the IBM Plex fonts and `components/bundle.css`. Set `data-gds-theme="light"` or `"dark"` on `<html>`.
- `grid.css` loads IBM Plex and Material Symbols from Google Fonts. For an app with a strict CSP (`default-src 'self'`) or an offline PWA, use `grid.local.css` of the npm package (at its root) with its `fonts/` folder beside it: the same styles with the fonts self-hosted. Its icon font has only the names in the `&icon_names=` list of `packages/web/base.css`.
- Choose the variant with `data-gds-density` on `<html>` (see Variants).
- Wrap the app in `GridProvider` to set the language and locale (see Language).
- The components here are plain React on `window.Grid`. In a codebase, keep the `gds-*` classes and token names, and either keep the components hand-written or rebuild their behaviour on Radix primitives.

## Language

Every built-in text (labels, placeholders, empty states, screen reader announcements) is English by default and can be translated with `GridProvider`. It also gives date, number and chart components their `locale` when they have no `locale` prop.

- Wrap the app once: `h(Grid.GridProvider, { locale: 'pt-BR', strings: Grid.strings.ptBR }, app)`.
- `Grid.strings.en` lists every key with its English default; `Grid.strings.ptBR` is a complete Brazilian Portuguese dictionary. Keys look like `dialog.close` and `table.selected`.
- Override single keys by spreading: `strings: { ...Grid.strings.ptBR, 'dialog.close': 'Sair' }`. Missing keys fall back to English.
- A text prop on a component (`placeholder`, `label`, `previousLabel`...) always beats the dictionary.
- Texts with values use `{name}` placeholders, like `'{n} selected'`; `Grid.fmt(template, vars)` fills them. A key ending in `.one` is used when `n` is 1.
- A new component takes its texts with `const t = useT()` and `t('component.name', vars)`, and adds a row to `STRINGS` in `packages/web/src/i18n.ts` (key, English, pt-BR). The `all` test in `packages/react/tests/layout.test.js` fails if the two dictionaries drift.
