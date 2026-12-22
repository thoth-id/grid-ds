# 0019. Fewer components: variations become props or parts

- Status: Accepted
- Date: 2026-12-21

## Context

Grid grew one component per variation. Several pairs render the same thing and differ by one behaviour: SegmentedControl and ToggleGroup, DropdownMenu and ContextMenu, Dialog and Sheet, Input.Radio and Input.Choice. App developers have to learn which one to pick, `shared/rules.md` needs a rule for each, and every fix lands twice (React and GPUI). Some copies drifted: ContextMenu has no ref, no controlled `open` and cannot open at a point, so gainly wrote its own hook; BottomSheet has its own focus trap and never makes the page behind it inert.

The owner reviewed a consolidation list on 2026-12-19, then a study on 2026-12-21 (two analysts reading every component, three design proposals and a skeptic checking them against the code).

## Decision

A variation is a prop or a part of one component, not a new component. Old names are removed at once, with no aliases, in React and GPUI together.

Decided merges and renames:
- SegmentedControl absorbs ToggleGroup (`multiple`, icons, `size`, disabled options). Toggle stays.
- Command and CommandDialog become one Command, modal by default, `inline` to embed it.
- AlertDialog is renamed Confirm.
- IconButton becomes `Button icon` without text. Button gains `count`; NotificationBell is removed.
- DayView, WeekView, MonthView, Agenda and ScheduleToolbar become one `Schedule` with a `views` array.
- InputDateRange becomes `range` on InputDate.
- HoverCard becomes Popover `mode="hover"`.
- InputSelect, InputCombobox and InputMultiSelect become one Select with `multiple` and `search`.
- Every overlay takes its opener as an `X.Trigger` part instead of the `trigger` prop. Tooltip keeps its children.
- DropdownMenu and ContextMenu become one public `Menu` on Anchor: `Menu.Trigger`, `Menu.Content`, a ref `open({ x, y, returnTo })` to open at a point, and a helper that puts the context menu on any element (a table row or cell). Menubar keeps its own state and renders `Menu.Content`.
- Sheet is removed: use `Dialog side`. Dialog's `alert` becomes `dismissible` (default `true`): `dismissible={false}` blocks Esc, outside press and the close button. Confirm sets it and keeps the `alertdialog` role internally.
- Input.Choice merges into `Input.Radio` (one choice) and `Input.Checkbox` with `options` (several), both with `layout="list" | "cells"`. Input.Checkbox without `options` stays a single checkbox.
- ChannelStrip becomes a template. Alert and Banner stay separate.

Order: `X.Trigger` with Menu, then Sheet and Dialog, then Radio and Checkbox. Each step is its own branch and CHANGELOG "Breaking" entry.

## Consequences

Fewer names to learn and one rule per job in `shared/rules.md`. Every app using an old name breaks on upgrade; the CHANGELOG lists each rename. Parts attached to a component are always bundled with it (`Object.assign` statics are not tree-shaken), so a part that brings heavy code needs its own decision.

Left for later, each needs its own decision:
- BottomSheet and ActionSheet into Dialog `side="bottom"` with a drag handle part. First BottomSheet reuses Dialog's focus trap and inert.
- TilePicker into Input.Radio and Input.Checkbox. It stays separate for now (one roving tab stop, pictures, icon-only sizes) and gains Form registration.

Rejected:
- `Input type="email" | "url"`: Password, Search and Tel keep real logic, so the API would mix types and parts for two names.
- HoldButton into Toggle: four hold-only props and about 280 lines every Toggle would carry.
- Group and Toolbar: different alignment, and `role="toolbar"` on a group of inputs is wrong. They may share CSS.
- Tabs, TabBar and SegmentedControl; Progress and Spinner; the charts; Knob and Fader; Kanban and Sortable; List and DataList; the two PWA prompts: different roles or data models.
- `cancelable` for `dismissible`: confused with the Cancel button and `event.cancelable`.
