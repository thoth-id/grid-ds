# 0009. Prop naming: variant, tone, size, on<Prop>Change, onOpen and onClose

- Status: Accepted
- Date: 2026-12-16

## Context

The same idea had different names across components: `onChange(value)` on Tabs, Fader and others but `onValueChange` on every Input and `onPressedChange` on HoldButton; `onOpenChange`, `onClose` and `onDismiss` for closing; `variant="danger"` on Button, `danger: true` on MenuItem and `tone: 'danger'` on ActionSheet. Popover, DropdownMenu and Tooltip could not be opened from outside. 0.4.0 already makes every app change its install path, so a breaking rename costs one migration.

## Decision

- Three separate axes. `variant` is the style (`primary`, `secondary`, `ghost`), `tone` is the colour meaning (`Tone`: `neutral`, `info`, `success`, `warning`, `danger`), `size` is `sm`, `md`, `lg`. Actions (Button, HoldButton, DownloadButton, the DropdownMenu trigger, MenuItem, ActionSheet actions) take only `tone: 'neutral' | 'danger'`, since status colours are for state. `<Button variant="danger">` becomes `<Button variant="primary" tone="danger">`.
- A callback that reports a new value of a prop is `on<Prop>Change`, named after that prop: `value` and `onValueChange`, `pressed` and `onPressedChange`, `page` and `onPageChange`, `items` and `onItemsChange`. Never `onChange(value)`: React already types `onChange` as the native event, so it clashes with HTML props and breaks code that reads `e.target.value`. Text inputs keep the native `onChange`.
- Opening and closing: uncontrolled by default (`defaultOpen`). An app that keeps the state passes `open` with `onOpen` and `onClose`. An app that only wants to trigger it uses the ref: `ref.current.open()` and `ref.current.close()`. `onOpenChange` and `onDismiss` are removed. Covers Dialog, AlertDialog, BottomSheet, ActionSheet, Popover, DropdownMenu, Tooltip, HoverCard, Command, NotificationCenter, the picker inputs, Banner, InstallPrompt and NotificationPrompt.

## Consequences

- One breaking migration in 0.4.0 for tolk, gainly and jarvis, listed in the release note.
- Code copied from Radix or shadcn needs `onOpenChange` turned into `onOpen` and `onClose`.
- Two ways to control opening (props and ref) to document and test.
- Rejected: aliases for the old names (two names for one thing is the drift this fixes); `onChange(value)` everywhere (clashes with the native event); `variant="danger"` for actions (mixes style and meaning).
