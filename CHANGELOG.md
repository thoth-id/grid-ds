# Changelog

Changes to Grid that users notice, newest first, following [Keep a Changelog](https://keepachangelog.com) and [semantic versioning](https://semver.org). `@thoth-dev/grid-ds` (React) and `grid-gpui` (Rust) share one version and one tag, `v<version>`, from 0.5.0 on; an entry that concerns only one of them says so. Before that there was only the React package. Install a release as shown in `packages/react/dist/README.md` or `packages/gpui/README.md`.

## Unreleased

## 0.6.0 (2026-12-24, `v0.6.0`)

All commits: https://github.com/thoth-id/grid-ds/compare/v0.5.0...v0.6.0

### Breaking

- `CardGrid` and `PadGrid` are removed: use `Group` with `layout="grid"`. `minWidth` stays, and its default for pads is 200px instead of 190px. In `grid-gpui`, `Group::new(id).layout(GroupLayout::Grid)`, with `.child(...)` for cards and `.pads(...)` for pads; `min_width` takes `Pixels`.
- `Group`: `orientation` is now `layout`: `<Group orientation="vertical">` becomes `<Group layout="vertical">`. In `grid-gpui`, `.orientation(Orientation::Vertical)` becomes `.layout(GroupLayout::Vertical)`.

### Added

- `Group`: `layout="grid"` puts cards, metrics, pads or your own cells in equal columns that share their lines. The pads of a group are one tab stop with arrow keys, in React also when each one is inside another element.
- `Input.Select`, `Input.Combobox` and `Input.MultiSelect`: options take `group` (labelled sections), `description`, `keywords` (searched, not shown) and `icon` (a name or your own node). `Input.Select` with `native` shows only `label` and `group`.
- `Input.Select`, `Input.Combobox` and `Input.MultiSelect`: `renderOption` and `renderValue` draw your own content, such as masked names, while screen readers still get `label`.
- `GridProvider`: `linkComponent` draws the links of `Sidebar`, `AppShell`, `TabBar`, `Breadcrumb` and `List` with a client router; their `onClick` receives the event.
- `Sidebar`, `TabBar`, `Breadcrumb`, `List` and `AppShell` sections: `icon` also takes your own node, and breadcrumb items have an `icon`.
- `Sidebar` and `AppShell`: an icon-only rail with `collapsed`, `defaultCollapsed`, `onCollapsedChange` and `showCollapseToggle`. New text keys `sidebar.collapse` and `sidebar.expand`.
- `Tooltip`: `side="right"`.
- `grid-gpui`: the same picker options (`InputOption` with `group`, `description`, `keywords` and `icon`), `render_option` and `render_value`, `IconSource` for your own icon element, `icon` in `BreadcrumbItem`, the collapsed `Sidebar` and `AppShell` rail and `TooltipSide::Right`. Router links are React only.

### Fixed

- React: `ChatComposer`: an empty field is one line, a long placeholder ends in an ellipsis instead of wrapping, and the height follows a change of width.
- React: `Toast`: on a phone width the toasts show above the `TabBar` and the `ChatComposer` instead of covering them.
- React: `CodeEditor`: the text is 16px in the comfortable density, so iOS does not zoom the page when the field gets focus.
- React: `Menu`, `Popover`, the pickers and other floating panels are no longer cut off by a scrolling ancestor, such as a `Table` row near the bottom; they follow the trigger on scroll while it is in view.
- React: in Safari, a second click on the trigger of `Popover`, `Anchor`, `Menu`, `NotificationCenter`, `Input.Select`, `Input.Date`, `Input.DateRange` and `Input.Time` closes it instead of opening it again.
- React: `Dialog`: a `width` wider than the screen is capped to it, so the footer buttons stay reachable.
- React: `Input.OTP`: Tab leaves an incomplete code instead of getting stuck on its first empty cell.
- React: `Dialog` and `BottomSheet`: Tab stays inside when their first or last control has `tabindex="-1"`.
- React: `TabBar`: it can be reached with Tab when `value` matches no enabled item.
- React: `Progress`: screen readers get a value from 0 to 100, like the bar, when `value` is outside that range.
- The 0.5.0 upgrade guide: the old `Dialog` `alert` closed with Esc, which `dismissible={false}` blocks too; a confirmation becomes `Confirm`.
- `grid-gpui`: the lists of `InputSelect`, `InputCombobox` and `InputMultiSelect`, and its tags, no longer cut the bottom of letters such as "g".
- `grid-gpui`: `Toast` no longer panics when its `on_close` updates the entity that closed the toast or pushed it out. `on_close` now runs after the current update.
- `Button`: a `loading` button keeps the focus and ignores presses, instead of being disabled. In React it has `aria-disabled` and not `disabled`, so a style or a test that looks for `:disabled` has to change.
- `Toast`: the time stops while the pointer is over a toast or the focus is in one, then goes on with what was left.
- React: `PixPayment`: the code field is as tall as the code, so its last line is not cut off.
- React: `AppShell`: the phone menu closes after a link also without `linkComponent`, and hidden text in the content no longer makes the whole page scroll.
- `grid-gpui`: the remove buttons of the `InputMultiSelect` tags and the presets of `InputDateRange` can be reached with Tab.

## 0.5.0 (2026-12-23, `v0.5.0`)

All commits: https://github.com/thoth-id/grid-ds/compare/v0.4.0...v0.5.0

### Breaking

All of these are in the React package. Old usage and new usage for each change are in "Upgrading to 0.5.0" in `packages/react/dist/README.md`. There are no aliases.

- `toast` and `Toaster` are replaced by `Toast.show` and `Toast.close`: `toast(options)` becomes `Toast.show(options)` and `toast.dismiss(id)` becomes `Toast.close(id)`. `GridProvider` draws the toasts, so remove `<Toaster />` and mount `GridProvider` if the app has none. The type `ToastFunction` is now `ToastNamespace`.
- `AlertDialog` is renamed `Confirm`, and `AlertDialogProps` is `ConfirmProps`. The text keys `extras.alertDialog.cancel`, `.confirm` and `.error` become `extras.confirm.*`. It is still announced as `alertdialog`.
- `CommandDialog` is merged into `Command`, which is now the modal: `<CommandDialog>` becomes `<Command>` with the same props, and a `<Command>` that was always visible in the page needs `inline`, or it shows nothing until it is opened. `CommandDialogProps` is part of `CommandProps`.
- `Dialog`, `Confirm`, `BottomSheet`, `ActionSheet`, `Popover` and `HoverCard` take their opener as an `X.Trigger` part (`Dialog.Trigger`, each with a flat export such as `DialogTrigger`) and the `trigger` prop is removed. `Popover` and `HoverCard` content goes in `Popover.Content` and `HoverCard.Content`. The trigger's own `onClick` still runs, and `preventDefault()` in it keeps the layer closed (not in `HoverCard`, which opens on hover and focus).
- `DropdownMenu` and `ContextMenu` are replaced by one `Menu`. A button menu is `Menu`, `Menu.Trigger` (any element, with its own props) and `Menu.Content` (`items`, `label`). For a context menu, spread `menuContextProps(ref)` on any element, such as a table row, and render `Menu` with the same ref; `defaultPosition` becomes `ref.current.open({ x, y, returnTo })`. Shift+F10, the Menu key and Ctrl+Return on macOS also open it, and editable text keeps the native menu. `MenuItem` is unchanged.
- `Sheet` is removed: use `Dialog` with `side="right"`, `"left"` or `"bottom"`. `Sheet` opened on the right by default; `Dialog` without `side` is the centred dialog. The `Sheet` parts and types become the `Dialog` ones, and the type `DialogSideProps` is removed.
- `Dialog`: `alert` becomes `dismissible` (default `true`). `dismissible={false}` stops Esc, a press outside and the close button from closing it. A dialog is always `role="dialog"`, so a hand-made confirmation with `alert` becomes `Confirm`.
- `Input.Choice` is removed: one choice is `Input.Radio` with `layout="cells"`, and several are `Input.Checkbox` with `options` and `layout="cells"`. `InputChoiceOption` and `InputChoiceProps` are replaced by `CheckOption`, `CheckLayout`, `InputCheckboxSingleProps` and `InputCheckboxGroupProps`.
- `TilePicker`: `type="radio" | "checkbox"` is replaced by `multiple` (boolean), and `TilePickerRadioProps` and `TilePickerCheckboxProps` become `TilePickerSingleProps` and `TilePickerMultipleProps`.
- `HoldButton` loses `variant="primary"`: off is outlined (`secondary`, the default) or `ghost`, and pressed is always a solid fill (`primary`, or `danger` with `tone="danger"`). To mark it as on, use `pressedIcon` or the fill.
- The `grid-pwa` command and the `@thoth-dev/grid-ds/pwa/*` templates (`sw.js`, `manifest.webmanifest`, `head.html`) are removed; apps keep their own copies.

### Added

- `Confirm.ask` and `Confirm.alert`: `await Confirm.ask({ title, description })` opens a confirmation from any code, with nothing to render, and resolves to `true` or `false`; `Confirm.alert` shows a message with one button. `GridProvider` draws them, one at a time, and without it the promise rejects. New text key `extras.confirm.ok`.
- `KeyboardShortcuts`: a dialog, opened with `?` (`hotkey`, `false` turns it off), that lists the active shortcuts in groups, with key caps that screen readers hear as text. Without `groups` it lists what the app declared, live as components mount and focus moves.
- `defineShortcuts` and `useShortcuts`: an app declares its shortcuts once (`n`, `mod+s`, `g d`, `mod+k mod+s`, checked by TypeScript), gives the catalog to `GridProvider shortcuts` and binds them to functions with `useShortcuts(handlers, { within, enabled })`. Single keys never run while the user types, works in a form or holds the key; `mod+` keys run in fields. `formatShortcut(keys)` gives the text of a key for the platform.
- `Anchor`: an unstyled floating panel to build your own (a swatch picker, a mention list), with `Anchor.Trigger`, `Anchor.Content`, `side`, `align`, `offset`, `flip` and `mode` (`click` or `hover`). It handles Esc, outside press, focus and ARIA.
- `Input.Radio`, and `Input.Checkbox` with `options` (a group of boxes with an array value): `layout="list"` or `"cells"`, and a `description` in every option.
- `TilePicker` joins a `Form` like the other inputs: with a `name` it submits its value (one entry per picked tile), and it takes `required` and `locked`.
- `HoldButton`: `pressedIcon` replaces `icon` while the button is pressed.
- `Command`: `Command.Trigger` and a ref with `open()` and `close()` for the modal, and `hotkey` takes a full key string (`mod+shift+p`).
- `Menu` and `Menubar` have typeahead: typing letters moves to the next enabled item whose label starts with them.
- `grid-gpui`: first release of the Rust crate for GPUI, in `packages/gpui/`, with the theme, the three densities and every component except `InstallPrompt` and `NotificationPrompt`. It starts at 0.5.0 to match the React package; `packages/gpui/README.md` lists the differences.

### Changed

- Every focus ring is drawn inside the control (2px `focus` colour over its border, then 1px of `bg`). `Input.Checkbox`, `Input.Radio` and `Input.Switch` ring their whole row instead of the 16px box, a `Table` selection checkbox rings its cell, and cells that share borders (`TilePicker`, `Kanban`, `List`, `Sortable`, `Input.DateRange`, `Input.Time`, `ActionSheet`) cover the shared lines.
- `Toggle`, `ToggleGroup`, `Toolbar`, `Transport`, `TilePicker` and `HoldButton`: on or selected is a solid `primary` fill instead of a border or outline, so it no longer looks like focus. The picture `TilePicker` shows a `surface-pressed` tint with its check mark, and `Input.Color` marks the selected preset with a check.
- `Kanban`: the board is one Tab stop instead of one per card. Arrows, Home and End move focus between cards; Space or Enter picks a card up and the arrows then move it. With `handle`, `Kanban` and `Sortable` ring the whole item instead of the grip.
- `Menu` and `Menubar`: opened with the mouse, a menu marks no item until an arrow key, like native menus.
- `Command`: `hotkey="k"` opens with Cmd+K on macOS only; Ctrl+K no longer opens it there. Tab and Shift+Tab move the active item, like the arrow keys, and the search row shows the focus ring.
- `Menu`, `Menubar`, `Command` and `Sidebar`: a `shortcut` shows one key cap per key (`G D`, `⇧ ⌘ Z`) instead of one run of text.
- `Table` with a sticky header or `virtual`: the vertical scrollbar starts below the header row, and with a mouse or trackpad it is a thin square bar (touch screens keep the native one).
- `AppBar` with `large`: the bar title fades in and the large title fades out with the scroll position, with no moment without a title.
- `Prose` italics and bold `CodeEditor` lines use the real IBM Plex Sans italic and IBM Plex Mono 600 faces, no longer synthesized by the browser.

### Fixed

- Floating panels (`Menu`, `Menubar`, `NavigationMenu`, `Popover`, `HoverCard`, `NotificationCenter`, `Tooltip` and the picker inputs) open on the opposite side when they do not fit and shift sideways to stay inside the window, instead of being cut off at the edge.
- `Popover`, `NotificationCenter`, `Menubar`, `NavigationMenu` and the picker inputs close when focus leaves them in any way, and clicking blank space no longer sends focus back to the trigger.
- `Menu`: moving to another menu button with Tab no longer leaves two menus open.
- `HoverCard`: only one is open at a time. Focusing a trigger while the pointer rested on another one used to open both.
- `BottomSheet` and `ActionSheet` make the rest of the page `inert` while open, like `Dialog`, so screen readers and Tab no longer reach what is behind them.
- `Dialog`, `Confirm` and `BottomSheet`: the element that gets the initial focus always shows its focus ring, also when the layer was opened with the mouse.
- `ActionSheet` and `NotificationCenter`: the focus ring of the first item is no longer clipped. `NotificationCenter` no longer doubles the line between day groups.
- `Resizable` and a locked `Input.Slider` no longer show the focus ring when a mouse press focuses them.
- `Sidebar`: the list scrolls just enough to show the active item, so the current page no longer sits out of view.
- `Input.DateRange`: reopened from the keyboard after the calendar moved to another month, focus fell to the page instead of the day, so Esc did nothing.
- `Input.Time`: options outside `min` and `max` look disabled, and an empty field opens at the first time it allows.
- `Kanban` and `Sortable` no longer flicker while a card is dragged, nor shake in WebKit browsers (Safari, Orion).
- `Table` with a sticky header or `virtual` closes the frame with a bottom border, and fixed-width columns of a `virtual` table keep their width.
- `AppShell`: the bottom lines of the sidebar header and the top bar are on the same line in every density, and the top bar search keeps its width and place whatever the breadcrumb length.
- `ChatThread`: the empty state is centred. Times in 12h locales have no leading zero (`9:20 AM`, not `09:20 AM`).
- `SendMatrix`: a hidden column header keeps the icon and the show button on one line (hidden columns are 80px wide, was 48px).
- `MonthView`: a day with a "+N more" button is no longer 1px taller. `Carousel` slides keep their divider inside the slide width.
- `Menubar`: a menu panel is at least 232px wide, as its CSS meant.
- `EmptyState`: the icon box is 40px, no longer 42px. `DataList`: a badge in a value no longer makes its row taller.
- `List` rows with `icon` keep the icon in a 20px slot, so text lines up across rows.
- A disabled `Accordion` item looks disabled, and a disabled `Transport` dims its time readout.
- `InstallPrompt`: the share and add icons of the iPhone and iPad steps sit inline at the end of the step text.

## 0.4.0 (2026-12-17, `v0.4.0`)

All commits: https://github.com/thoth-id/grid-ds/compare/v0.3.0...v0.4.0

### Breaking

Old usage and new usage for each change are in "Upgrading to 0.4.0" in `packages/react/dist/README.md`.

- Install path: `#v0.4.0&path:/packages/react/dist` replaces `#v0.3.0&path:/dist`.
- Actions take `variant` for the style and `tone` for the meaning: `<Button variant="danger">` becomes `<Button variant="primary" tone="danger">`, and menu items `{ danger: true }` become `{ tone: 'danger' }`.
- Callbacks that report a new value are named `on<Prop>Change`, for example `onValueChange` in place of `onChange` on `Tabs`, `TabBar`, `SegmentedControl`, `Calendar`, `Accordion`, `ToggleGroup`, `TilePicker` and `ChatComposer`.
- Everything that opens and closes uses `defaultOpen`, or `open` with `onOpen` and `onClose`, and a ref with `open()` and `close()`.
- Sections are parts passed as children instead of props: `<Card title="...">` becomes `<Card><Card.Header><Card.Title>...`, and content goes in `X.Content`. This covers `Card`, `Dialog`, `Sheet`, `BottomSheet`, `Alert`, `Banner`, `EmptyState`, `PageHeader`, `AppShell` and `Sidebar`.
- Local CSS variables of `Fader`, `Meter`, `Spectrum`, `Waveform`, `Tree`, `InputSlider`, `SendMatrix` and `NavigationMenu` start with `--gds-`.
- Self-hosted font files are grouped by family, with their licenses.

### Added

- `Prose`: styles rendered rich text, such as Markdown output.
- `CodeEditor`: an editable code field with line numbers, Tab indentation, an optional highlighter and `Form` support.
- `LogView`: a streaming log that follows the newest line, with row tones, a time column and a level filter.
- `ChatThread`: `ChatThread.Footer`, `ChatThread.Empty`, `maxWidth`, and `announce` with a `polite` or `assertive` level.
- `ChatComposer` slots and `ChatMessage.Actions`.
- `AppShell`: `AppShell.Aside`, a phone mode with `AppShell.TabBar`, `breakpoint` and `asideBreakpoint`, and a skip link.
- `List`: rows take `icon`, `chevron`, `tone` and `muted`, the list takes `wrap`, and `List.Row` takes `List.Leading`, `List.Trailing` and `List.Actions`.
- `CodeBlock`: `wrap` and `maxHeight`.
- `Button`: `block` for full width.
- `BottomSheet`: `padded`.
- `Empty` part on `Table`, `Command`, `InputCombobox` and `InputMultiSelect`.
- Development warnings for dialogs without a name and for dropped parts.

### Changed

- `index.d.ts` is generated from the TypeScript sources, so the types match the code.

### Fixed

- `ChatThread`: stays at the bottom after being hidden and shown.
- Public types that were missing from `index.d.ts` are exported.

## 0.3.0 (2026-12-14, `v0.3.0`)

All commits: https://github.com/thoth-id/grid-ds/compare/v0.2.1...v0.3.0

### Added

- `toast.dismiss` and an `onDismiss` callback on toasts.
- `Icon` is exported, with the `IconName` type and the `iconNames` list.
- `Alert`: the `role` can be overridden or removed.

## 0.2.1 (2026-12-14, `v0.2.1`)

All commits: https://github.com/thoth-id/grid-ds/compare/v0.2.0...v0.2.1

### Changed

- `TabBar`: the badge is read as "label, count" unless the item gives a `badgeLabel`.
- The global bundle needs the `ReactDOM` global as well as `React`.

### Fixed

- Every component uses a layout effect that is safe during server rendering.
- `Tooltip` renders in a portal, so a parent with hidden overflow no longer clips it.
- `Popover`: moves focus in on open, returns it on close and closes when Tab leaves it.
- `Dialog`: the page behind is inert while open, and the trigger's `onClick` still runs.
- `Knob`: the mouse wheel changes it only when focused, and the page scrolls at the limits.
- `HoldButton`: reports cancel, releases on blur and unmount, and icon-only buttons are square.
- `InputSwitch`: 24px touch target.
- Keyboard shortcut hints (`Sidebar`, `Pad`): text no smaller than 12px.
- The `hidden` attribute hides `PadGrid`, `Accordion` panels, buttons and forms again.
- `Accordion`: closed panels are inert on React 19 too.
- Inputs merge their own `aria-describedby` with the hint and error ids.
- 35 Material Symbols that rendered as text are in the font subset.

## 0.2.0 (2026-12-14, `v0.2.0`)

All commits: https://github.com/thoth-id/grid-ds/compare/v0.1.0...v0.2.0

### Added

- `grid.local.css` with self-hosted fonts, for strict CSP and offline apps.
- Icons: `adjust`, `bookmark`, `chevron_right`, `dns`, `expand` and `mic_off`.

## 0.1.0 (2026-12-13, `v0.1.0`)

All commits: https://github.com/thoth-id/grid-ds/commits/v0.1.0

### Added

- First release: core styles, three densities, `GridProvider` with English and pt-BR, the `Input.*` API with masks and Brazilian documents, `createForm`, overlays, mobile, chat, schedule, chart and audio components, Pix and PWA helpers, page templates, the docs site and the Claude Design export.
