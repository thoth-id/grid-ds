# Changelog

Changes to `@thoth-dev/grid-ds` that users notice, newest first, following [Keep a Changelog](https://keepachangelog.com) and [semantic versioning](https://semver.org). Releases are tagged `react-v<version>` from 0.4.0 on and `v<version>` before that. Install a release as shown in `packages/react/dist/README.md`.

## Unreleased

### Breaking

- `toast` and `Toaster` (React) are replaced by `Toast.show` and `Toast.close`, with no alias: `toast(options)` becomes `Toast.show(options)` and `toast.dismiss(id)` becomes `Toast.close(id)`. `GridProvider` draws the toasts, so remove `<Toaster />` and mount `GridProvider` if the app has none. The type `ToastFunction` is now `ToastNamespace`.
- `grid-gpui` `toast(cx, ..)` and `dismiss_toast(cx, id)` become `Toast::show(cx, ..)` and `Toast::close(cx, id)`, with no alias.
- `AlertDialog` (React and `grid-gpui`) is renamed `Confirm`, with no alias and the same props: `AlertDialog.Trigger` and `AlertDialogTrigger` become `Confirm.Trigger` and `ConfirmTrigger`, the `AlertDialog*` types `ConfirmProps`, `ConfirmTriggerProps` and `ConfirmComponent`, and the text keys `extras.alertDialog.cancel`, `.confirm` and `.error` become `extras.confirm.*` (`Text::ExtrasConfirm*` in `grid-gpui`). It is still announced as `alertdialog`.
- `CommandDialog` (React) is merged into `Command`, with no alias. `Command` is now the modal: `<CommandDialog>` becomes `<Command>` with the same props, and a `<Command>` that was always visible in the page needs `inline`, or it shows nothing until it is opened. `CommandDialogProps` is part of `CommandProps`.
- `grid-gpui` `CommandDialog` is merged into `Command`, with no alias: `CommandDialog::new(id, Command::new(id2).groups(..))` becomes `Command::new(id).groups(..)`, with the same `hotkey`, `trigger`, `handle`, `label` and open state. A `Command` in the page needs `.inline(true)`. `label` now also names the search field of the modal.
- `grid-gpui` `InputChoice` and `InputChoiceOption` are removed, with no alias: one choice is `InputRadio::new(id).layout(CheckLayout::Cells)` with `InputRadioOption`s, several are `InputCheckbox::new(id).layout(CheckLayout::Cells).options([InputCheckboxOption::new(..)])`. `min_width` and `description` move with them. `InputChoice::value` took a list for both; `InputRadio::value` now takes one value and `InputCheckbox::value` a list, and `InputRadio::on_value_change` gets `&SharedString` (the checkbox group gets `&[SharedString]`).
- `grid-gpui` `InputRadio` gains `layout(CheckLayout)` (`List` by default, or `Cells`), `min_width` and an option `description`, shown under the label in both layouts. `InputCheckbox` with `options` is a group of boxes with the same `layout`, `min_width`, option `description`, `disabled` and `locked`, and `CheckLayout`, `InputCheckboxOption` are new exports. `TilePicker` gains `disabled` and `locked`; its `multiple` stays. A radio or checkbox list row with a description aligns its box with the first line.
- `Dialog`, `Confirm` (was `AlertDialog`), `KeyboardShortcuts`, `BottomSheet`, `ActionSheet`, `Popover` and `HoverCard` (React) take their opener as an `X.Trigger` part (`Dialog.Trigger`, `Confirm.Trigger`, `KeyboardShortcuts.Trigger`, `BottomSheet.Trigger`, `ActionSheet.Trigger`, `Popover.Trigger`, `HoverCard.Trigger`, each with a flat export) and the `trigger` prop is removed, with no alias. `Popover` and `HoverCard` content goes in `Popover.Content` and `HoverCard.Content`, and `Popover.Trigger` is `Anchor.Trigger`. `Confirm`, `KeyboardShortcuts` and `ActionSheet` now take children for the trigger. The trigger's own `onClick` still runs and `preventDefault()` in it keeps the layer closed (HoverCard opens on hover and focus, not on click); `BottomSheet` ignored it before.
- `grid-gpui` `Popover`, `Anchor` and `HoverCard`: the trigger is set with `.trigger(element)` instead of the second argument of `new`, like `Dialog`, so `Popover::new(id, button)` becomes `Popover::new(id).trigger(button)`. Without a trigger they open only through `open` or a handle.
- `grid-gpui` `Menu` replaces `DropdownMenu` and `ContextMenu`, with no alias: `DropdownMenu::new(id).label(..).items(..)` becomes `Menu::new(id).trigger(Button::new(..)).items(..)` (the button, its icon and its tone are now yours), and `ContextMenu::new(id).child(area)` becomes a `MenuHandle` given to `Menu::new(id).handle(&handle)` (as the first child of the area) and to `area.menu_context(&handle)`. `MenuHandle` opens the menu at its trigger or, with `open_at`, at a window point. `ContextMenu::default_position` is replaced by `open_at` on the handle. A menu that starts open with `default_open` no longer takes focus.
- `grid-gpui` `Align` gains `Center` (used by `Anchor`, `Popover`, `Menu` and `HoverCard`), so a `match` over every `Align` value needs a new arm.
- `DropdownMenu` and `ContextMenu` (React) are replaced by one `Menu` on `Anchor`, with no alias. A button menu is `Menu`, `Menu.Trigger` (the button, any element) and `Menu.Content` (`items`, `label`); `DropdownMenu`'s `label`, `icon`, `variant`, `tone` and `size` are now the trigger element's own props. `ContextMenu` has no wrapper: spread `menuContextProps(ref)` on any element (a table row or cell) and render `Menu` with the same ref. The ref gives `open({ x, y, returnTo })` to open at viewport coordinates (`position: fixed`, flips and shifts inside the window, no portal; `defaultPosition` is removed), `open()` at the trigger and `close()`. `Menu` takes `open`, `onOpen` and `onClose`. When it opens at a point it goes right and down from it, to the left of it and above it when it does not fit, like native menus, and an open menu moves when it is opened again at another point. A menu without `label` is named by its trigger. A right-click inside the panel no longer opens the native menu. Shift+F10, the Menu key and Ctrl+Return on macOS open it at the bottom left corner of the focused element instead of the area's top left; editable text keeps the native menu, and the focus goes back to the element that had it. New names: `Menu`, `MenuContent`, `MenuTrigger`, `menuContextProps` and the types `MenuProps`, `MenuHandle`, `MenuOpenAt`, `MenuTriggerProps`, `MenuContentProps`, `MenuContextProps`, `MenuComponent`; `MenuItem` is unchanged.
- `HoldButton` (React and `grid-gpui`) loses `variant='primary'`: off is outlined (`secondary`, the default) or `ghost`, and pressed is always a solid `primary` fill (`danger` with `tone='danger'`). `grid-gpui` `HoldButton` takes its own `HoldButtonVariant` (`Secondary`, `Ghost`) instead of `ButtonVariant`. To mark it as on, use `pressedIcon` or the fill.
- `Sheet` (React) is removed, with no alias: use `Dialog` with `side="right"`, `"left"` or `"bottom"` (`Sheet` defaulted to `right`; `Dialog` without `side` stays the centred dialog). `Sheet.Trigger`, `Sheet.Header`, `Sheet.Title`, `Sheet.Description`, `Sheet.Content`, `Sheet.Footer`, their flat exports and the `Sheet*` types become the `Dialog` ones. `Dialog` (React) `alert` becomes `dismissible` (default `true`): `dismissible={false}` stops Esc, a press outside and the close button from closing it, and `showClose` is then ignored. A dialog is always `role="dialog"`; `Confirm` keeps `role="alertdialog"`, Esc as Cancel and no close button, so a hand-made confirmation with `alert` becomes `Confirm`.
- `grid-gpui` `Sheet` is removed, with no alias: use `Dialog::new(id).side(DialogSide::Right)` (or `Left`, `Bottom`). `Sheet` defaulted to the right edge; `Dialog` without `side` stays the centred dialog. `NotificationCenter` and `AppShell` use `Dialog` with a side, and the `Sheet` key context is gone from the single-key shortcut filter (a side dialog is a `Dialog`).
- `grid-gpui` `Dialog::alert(bool)` is replaced by `Dialog::dismissible(bool)` (default true), with no alias. When false, Esc and a press on the scrim do not close it and no close button is drawn, even with `show_close`, and only its own buttons (`close_dialog`), a handle or `open` close it. `Confirm` keeps its behaviour (Esc and Cancel close it, the scrim does not).
- `Input.Choice` (`InputChoice`, React) is removed, with no alias. One choice is `Input.Radio` with `layout="cells"` (`minWidth` sets the cell width); several choices are `Input.Checkbox` with `options` and `layout="cells"` (`value` and `onValueChange` are string arrays, `name` submits each checked value). `Input.Radio` and `Input.Checkbox` with `options` take `layout="list" | "cells"` (default `list`, today's look), and every option takes `description`. A single `Input.Checkbox` without `options` is unchanged. `InputChoiceOption` and `InputChoiceProps` are replaced by `CheckOption`, `CheckLayout`, `InputCheckboxSingleProps` and `InputCheckboxGroupProps`.
- `TilePicker` (React): `type="radio" | "checkbox"` is replaced by `multiple` (boolean), with no alias, and `TilePickerRadioProps` and `TilePickerCheckboxProps` become `TilePickerSingleProps` and `TilePickerMultipleProps`.

### Added

- `Confirm.ask` and `Confirm.alert` (React): `await Confirm.ask({ title, description })` opens a confirmation from any code, with nothing to render, and resolves to `true` or `false`; `Confirm.alert` shows a message with one button. `GridProvider` draws them, one at a time, and without it the promise rejects. New text key `extras.confirm.ok`.
- `grid-gpui` `Confirm::ask` and `Confirm::alert` take a `ConfirmOptions` and return a future with the answer. Every window with a `gpui_base::Root` draws its own.
- `TilePicker` (React) joins a `Form` like the other inputs: with a `name` it submits its value (one entry per picked tile), and it takes `required` and `locked`.
- `HoldButton` `pressedIcon` (React) and `pressed_icon` (`grid-gpui`): an icon that replaces `icon` while the button is pressed.
- `Anchor` (React and `grid-gpui`): an unstyled floating panel to build your own (a swatch picker, a mention list), with `Anchor.Trigger` and `Anchor.Content` parts (`AnchorTrigger`, `AnchorContent` for Server Components), `side`, `align`, `offset`, `flip` and `mode` (`click` or `hover`). It gives Esc, outside press, focus out and focus return, `aria-expanded` and `aria-controls` on the trigger, `role="group"` on a content with a `label` and no `role`, and the usual `open`, `onOpen`, `onClose` and ref.
- `KeyboardShortcuts` (React and `grid-gpui`): a `Dialog` titled "Keyboard shortcuts", like the one on GitHub, with groups in bordered boxes (title row, then label and key caps per shortcut, alternatives joined by "or") in two columns when wide enough. It opens with `?` (`hotkey`, `false` turns it off) and, as every layer, with `open`/`onOpen`/`onClose` or a ref. Screen readers read each row as text ("Go to dashboard: G then D", "Open command palette: Command K") instead of the key caps.
- `defineShortcuts` and `useShortcuts` (React): an app declares its shortcuts once (`keys` as in VS Code: `n`, `mod+s`, `g d`, `mod+k mod+s`, with autocomplete and type errors for malformed keys, `label`, `group`), gives the catalog to `GridProvider shortcuts` and binds ids to functions with `useShortcuts(handlers, { within, enabled })`. Single keys never run while the user types, works in a form or composes with an IME, nor on a held key; `mod+` keys run in fields. Sequences wait one second per step. The deepest `within` wins, a modal hides the bindings outside it, and development builds warn about two bindings on the same key. `formatShortcut(keys)` gives the text of a key for the platform.
- `ShortcutCatalog`, `ShortcutDef`, `ShortcutsExt::on_shortcut` and `format_shortcut` (`grid-gpui`): the same catalog on GPUI's keymap. Entries use the key strings of React (`g d`, `mod+s`, `shift+?`), `mod` becomes Cmd or Ctrl, `within` is a key context, and `bind(cx)` calls `bind_keys` and returns the conflicts it found (same keys in the same context, `g` beside `g d`), which debug builds also print. Single keys get a context predicate that leaves out text fields, forms and, unless the entry has a `within`, open layers; a held key runs a handler once. The windows must use `gpui_base::Root`. `KeyboardShortcuts` without `groups` lists the entries that work where focus was when it opened. The `hotkey` of `KeyboardShortcuts` and `CommandDialog` follow the same key strings and rules and list themselves in `KeyboardShortcuts`; `CommandDialog` `hotkey("k")` is `mod+k`. `ignores_shortcut` and `ignores_key` are removed.
- `grid-gpui`, a Rust crate for GPUI in `packages/gpui/`, with the theme, the three densities and every component except `InstallPrompt` and `NotificationPrompt`. `packages/gpui/README.md` lists the differences from React.

- `Menu` and `Menubar` menus have typeahead, like `grid-gpui`: typing letters moves to the next enabled item whose label starts with them.

### Changed

- `Toggle`, `ToggleGroup`, `Toolbar`, `Transport`, `TilePicker` and `HoldButton` (React and `grid-gpui`): on or selected is a solid `primary` fill with `on-primary` content instead of a border or outline, so it no longer looks like focus. It goes to `primary-hover` on hover, two neighbouring pressed toggles keep a 1px `bg` divider, and the picture `TilePicker` shows a `surface-pressed` tint with its check mark.
- `Kanban` (React and `grid-gpui`): the board is one Tab stop instead of one per card. Up, Down, Left, Right, Home and End move focus between cards; Space or Enter still picks a card up and the arrows then move it.
- React and `grid-gpui`: every focus ring is drawn inside the control (2px `focus` colour over its border, then 1px of `bg`), and `Input.Checkbox`, `Input.Radio`, `Input.Switch` and `Input.Choice` ring their whole row instead of the 16px box. A `Table` selection checkbox rings its cell (ADR 0018).
- `Menu` (React and `grid-gpui`): opened with the mouse, the menu takes focus and marks no item until an arrow key, like native menus; opened from the keyboard, the first item is focused as before.
- `grid-gpui` layers (dialogs, sheets, popups, toasts, tooltips, scrims) animate in like React, and not under reduced motion.
- `Popover` (React and `grid-gpui`) is built on `Anchor`: same props and look.
- `CommandDialog` (React): `hotkey="k"` opens with Cmd+K on macOS only; Ctrl+K no longer opens it there. Elsewhere it is Ctrl+K as before.
- `KeyboardShortcuts` (React): without `groups` it lists the active bindings (label, keys and `group` from the catalog), live as components mount and focus moves. The `hotkey` of `KeyboardShortcuts` and `CommandDialog` use the same registry, so they appear in the list and conflicts are reported. The `hotkey` of `CommandDialog` accepts a full key string (`mod+shift+p`).
- `Menu`, `Menubar`, `Command` and `Sidebar` (React and `grid-gpui`): a `shortcut` shows one key cap per key (`G D`, `⇧ ⌘ Z`, `Ctrl Shift Z`) instead of one run of text. The text splits on spaces, then on `+` or after each leading `⌃ ⌥ ⇧ ⌘`.
- `Command` and `CommandDialog` (React and `grid-gpui`): Tab moves the active item down and Shift+Tab moves it up, like the arrow keys, and focus stays in the search box. The search row shows the 2px focus ring while the box has focus. The examples note that the G, D, P and N shortcuts work outside the search field and show the command that ran.
- `Prose` italics and bold `CodeEditor` lines use the real IBM Plex Sans 400 italic and IBM Plex Mono 600 faces, no longer synthesized by the browser.
- `Tooltip` (React): opens on the other side when its `side` has no room and shifts sideways to stay inside the window, like `grid-gpui`.
- `grid-gpui` `Button`, `IconButton`, `Tabs`, `SegmentedControl`, `Sidebar`, `Tree`, `Menubar` and `NavigationMenu`: hover and pressed colours fade over 120 ms like React.
- `grid-gpui` `ActionSheet`, `Agenda`, `Calendar` (and its month buttons), `InputChoice`, `InputDateRange`, `InputTime`, `List`, `MonthView`, `NotificationCenter`, `Pad`, `Stepper`, `TabBar`, `TilePicker`, `XYPad`, `Fader`, `Meter`, `Knob`, `Input` (and so `InputMultiSelect`), `CodeEditor`, `Breadcrumb`, `Sortable` and `Kanban` handles, `Link` (and so `Prose`), `FlowGraph`, `AppBar` and `DownloadButton` fade their hover, selected and focus colours over 120 ms like React, and a fade that is reversed halfway starts from the colour on screen.
- `grid-gpui` `Tabs`, `SegmentedControl`, `TabBar` and `Pad` fade the colours, and the `Tabs` underline, when the selected item changes; `FlowGraph` fades dimmed nodes and edges, `Fader` fades when `dimmed` changes (`ChannelStrip` mute), and the `DownloadButton` progress bar moves over 200 ms.
- `grid-gpui` `BarChart` and `LineChart` fade the popover and the bar highlight in over 120 ms, like React (none with reduced motion).
- `InputChoice` (React and `grid-gpui`): a checked cell has a `surface-pressed` tint instead of a `primary` outline. `InputColor` (React and `grid-gpui`): the selected preset shows a check mark, and only keyboard focus draws a ring.

### Fixed

- `BottomSheet` and `ActionSheet` (React) make the rest of the page `inert` while open, like `Dialog`, so screen readers and Tab no longer reach what is behind them; the page is restored on close. A `contained` sheet only makes its host `inert`, and Tab is trapped with the same helper as `Dialog`.
- `Input.DateRange` (React): reopened from the keyboard after the calendar moved to another month, focus fell to the page instead of the day, so Escape did nothing.
- `HoverCard` (React and `grid-gpui`): only one is open at a time. Focusing a trigger while the pointer rests on another one used to open both; opening a card now closes the other at once, with no close delay.
- `grid-gpui` `Menu`: a right-click while a menu that started open is showing moves it, instead of closing it.
- `grid-gpui` `IconName::More` and `IconName::Settings` draw `more_horiz` and `tune`, like the short names `more` and `settings` in React. `Prose` list markers and the `InputChoice` selected ring sit as in React.
- `grid-gpui` `XYPad`, `SendMatrix`, `Knob`, `Fader`, `ChannelStrip`, `DayView`, `WeekView`, `ScheduleToolbar`, `CodeEditor` and `PixPayment` match React: the `XYPad` value row stays as wide as the pad and its crosshair is a 1px line, `SendMatrix` fader and meter widths, `Knob` and `Fader` marks, hour labels, the code start and the Pix code line breaks.
- `MonthView` (React): a day with a "+N more" button is no longer 1px taller; `Carousel` slides keep their divider inside the slide width.
- `EmptyState` (React): the icon box is 40px as its CSS says, no longer 42px. `DataList` (React): a badge in a value no longer makes its row taller.
- `grid-gpui` `Input.Select`, `Input.Date`, `Input.DateRange`, `Input.Time` and `Input.Color` that start open (`default_open`) leave focus where it is, like React, so no focus ring shows until the user opens one. `Input.Color` swatch and thumb rings, `Input.File` row heights and size column, the locked joined `Input.Number` edges, the sans `Input.Time` placeholder, disabled `Input.Slider` and `Input.Checkbox` colours match React.
- `ChatThread` (React): the empty state is centred in the panel.
- `grid-gpui` `Button` (and so every disabled button, such as the `ChatComposer` send button) draws its disabled look as a blended colour instead of fading the whole button, so the icon is no longer faded twice. `Table` rows, header and checkbox column, `AppBar` heights, the grouped `ChatMessage` bubble, the `ChatThread` height, `TilePicker` previews, the inline `Code` chip, `List` wrapping, the `PageHeader` bottom line and the last `Stepper` row match React.
- `Sidebar` (React and `grid-gpui`): the list scrolls just enough to show the active item on first render, when the active item changes and when the list changes length (a filter), so the current page no longer sits out of view.
- Floating panels (React and `grid-gpui`): `Menu`, `Menubar`, `NavigationMenu`, `Popover`, `HoverCard`, `NotificationCenter` and the pickers (`Input.Select`, `Input.Combobox`, `Input.MultiSelect`, `Input.Date`, `Input.DateRange`, `Input.Time`, `Input.Color`) open on the opposite side when they do not fit below, and shift sideways to stay inside the window, instead of being cut off at the edge. They are measured before paint and again on resize and scroll. A panel that fits does not move. In `grid-gpui`, `Tooltip` flips too, `Menu` opened at a point keeps its window clamp, and a panel whose trigger moves while open follows one frame late.
- React: `Popover`, `NotificationCenter`, `Menubar`, `NavigationMenu` and the picker inputs share one internal base with `Menu`. Focus leaving is now caught on any move (also to nothing), `Popover`, `NotificationCenter` and the pickers get the same Esc and outside press handling, and clicking blank space no longer sends focus back to the trigger.
- `Menubar` (React): a menu panel is at least 232px wide, as its CSS meant; the width rule was invalid and ignored.
- `ActionSheet` and `NotificationCenter` (React): the focus ring of the item that takes focus on open is drawn inside the item, no longer clipped outside it. `NotificationCenter` no longer doubles the line between day groups.
- `grid-gpui`: the floating-layer shadow (`shadow-pop`) is as tight as React's, `ActionSheet` rows have 20px icons, the 53px list rows, the title separator and the focus ring of React, `NavigationMenu` carets sit as in React, and the `KeyboardShortcuts` list starts with the layer hotkey.
- `grid-gpui`: `Menubar` and `NavigationMenu` close when focus leaves them, `Menu` uses the shared layer, and a controlled `Popover` or picker reports one `on_close` per Esc instead of two.
- The single-key shortcuts of the `Command`, `CommandDialog`, `Sidebar` and `Pad` examples (React and `grid-gpui`) use `useShortcuts` (React) / the shortcut catalog (`grid-gpui`). Before, they also ran with focus on a checkbox, radio or button inside a form, in a `role="textbox"` field, during IME composition, and again on every repeat of a held key.
- `grid-gpui` `InputSwitch`, `InputCheckbox`, `InputRadio`, `InputChoice` and `Progress` animate state changes like React: the switch thumb slides and the box, mark and radio dot fade over 120ms, and the fill of a determinate `Progress` grows over 200ms (none with reduced motion).
- `Dialog` and `AlertDialog` (React and `grid-gpui`, also `BottomSheet` in React): the button or field that gets the initial focus always shows its focus ring, also when the dialog was opened by a mouse click or opened again. The ring stays until focus moves or a pointer goes down.
- `Menu` (React and `grid-gpui`): a menu closes when the focus moves to another element, without taking the focus back, so moving to another menu button with Tab no longer leaves two menus open.
- `Kanban` and `Sortable` no longer flicker while a card is dragged: the slide animation of the other cards restarted on every pointer move.
- `Kanban` and `Sortable` no longer shake in WebKit browsers (Safari, Orion) while a card is dragged: sub-pixel noise in the running slide restarted it on every pointer move.
- `Table` with a sticky header or `virtual` closes the frame with a bottom border, in React and `grid-gpui`, also when the last visible row is cut by the scroll area.
- `Table` with a sticky header or `virtual`: the vertical scrollbar starts below the header row, like `grid-gpui`, instead of running beside it. With a mouse or trackpad it is a thin square custom bar (touch screens keep the native one).
- `Pad` (React and `grid-gpui`): the focus ring is drawn outside the pad with a 2px gap, so it no longer collides with the progress bar of a playing pad.
- `SendMatrix` (React and `grid-gpui`): a hidden column header keeps the icon and the show button on one line (hidden columns are 80px wide, was 48px).
- `AppShell` (React and `grid-gpui`): the bottom line of the sidebar header and the bottom line of the top bar are on the same line in every density, with or without a search in the bar. Both rows are `control height + space-4 + 1px` tall.
- `AppShell` (React and `grid-gpui`): the top bar search keeps its 360px width and its place next to the actions whatever the breadcrumb length; the breadcrumb takes the free space and cuts the current page with an ellipsis.
- `AppBar` (React and `grid-gpui`) with `large`: the bar title fades in while the large title goes under the bar and the large one fades out, both tied to the scroll position, so there is no moment without a title and no half-cut title.
- `InstallPrompt`: the share and add icons of the iPhone and iPad steps sit inline at the end of the step text.
- `grid-gpui`: a layer that is open when the window starts (`default_open`) shows the focus ring on its focused element before any input, like React. Only a mouse press hides it, not a move, like `:focus-visible`.
- `grid-gpui` `Carousel` glides between slides (300ms, no animation with reduced motion) like React's smooth scroll, and `Resizable` lines fade between their states over 120ms like the React handle.
- `Resizable` and `InputSlider` (locked) no longer show the focus ring when a mouse press focuses them, in WebKit too; keyboard focus keeps the ring.
- `List` rows with `icon` keep the icon in a 20px slot, so text lines up across rows.
- A disabled `Accordion` item looks disabled.
- A disabled `Transport` dims its time readout.
- Fixed-width columns of a virtual `Table` keep their width.
- `InputTime` options outside `min` and `max` look disabled, and an empty field opens at the first time it allows.
- `ChatMessage` and `ChatThread` times in 12h locales have no leading zero (`9:20 AM`, not `09:20 AM`); 24h locales keep it (`09:20`).
- `TilePicker`, `InputChoice`, `Kanban`, `List`, `Sortable`, `InputDateRange`, `InputTime` and `ActionSheet` (React and `grid-gpui`): the focus ring covers the lines the cell shares with its neighbours, so no grey line shows outside it and the gap inside is even.

### Removed

- The `grid-pwa` command and the `@thoth-dev/grid-ds/pwa/*` templates (`sw.js`, `manifest.webmanifest`, `head.html`); apps keep their own copies.
- `Sortable` and `Kanban` with `handle` (React and `grid-gpui`): focusing the grip rings the whole item, like an item without a handle, instead of only the 36px grip, and the ring covers the lines the item shares with its neighbours.
- `grid-gpui` `InputDateRange`: the presets take Tab and show the focus ring on keyboard focus, drawn like React.

## 0.4.0 (2026-12-17, `react-v0.4.0`)

All commits: https://github.com/thoth-id/grid-ds/compare/v0.3.0...react-v0.4.0

### Breaking

Old usage and new usage for each change are in "Upgrading to 0.4.0" in `packages/react/dist/README.md`.

- Install path: `#react-v0.4.0&path:/packages/react/dist` replaces `#v0.3.0&path:/dist`, and tags are now `react-v<version>`.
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
