# 0010. Parts as children instead of slot props, and the remaining naming rules

- Status: Accepted
- Date: 2026-12-16

## Context

Containers took their sections as props with mixed names: `action` on Alert, Banner and EmptyState, `actions` on Card, PageHeader and AppShell, `header` and `footer` on AppShell, Sidebar, Dialog and BottomSheet, `emptyText` on Command and the pickers next to `empty` on Table. ChatComposer and ChatMessage already took parts as children (`ChatComposer.Leading`, `ChatMessage.Actions`). An audit after ADR 0009 also found names that still meant two things. 0.4.0 is not out, so these changes join its migration.

## Decision

- Sections are parts passed as children, the shadcn model: `X.Header`, `X.Title`, `X.Description`, `X.Actions`, `X.Content`, `X.Footer`, `X.Empty`, and `X.Leading` / `X.Trailing` for the sides (never left/right, which swap in right-to-left languages). Parts render in the order written, except where the layout fixes a place: `Actions` always ends the row in `Card.Header`, `Alert`, `Banner` and `PageHeader` (`EmptyState` renders it where written), `BottomSheet.Header` sits under the drag handle, and the AppShell and Sidebar parts fill fixed areas. Close buttons are drawn by the container (`showClose`), not by a part. Content always goes in `X.Content`; loose children are not content. Each component accepts only the parts it uses. Every part also has a flat export (`CardFooter`), because `Card.Footer` fails in Next.js Server Components.
- Props stay for short accessible text (`label`), list data (`items`, `menus`, ActionSheet and AppBar `actions` arrays, `breadcrumb`) and behaviour. A title part wires `aria-labelledby` through context where the container needs a name (Dialog, BottomSheet).
- Ready-made presets keep their props: AlertDialog, InstallPrompt, NotificationPrompt.
- Naming: `onSelect(item)` picks an item, so the calendars' `onOpen(event)` becomes `onSelect`; `on<Place>Click` (`onDayClick`, `onSlotClick`, `onStepClick`) acts on a place, not an item. `layout` picks a component's shape (InputFile, InstallPrompt), `variant` only the style. Booleans that toggle a part are `showX` (BottomSheet `showClose`). "At most N" is `max<Things>` (Timeline `maxItems`). One shared `Size` type. Menubar and NavigationMenu items get a `value`, and the component takes `value` / `defaultValue` / `onValueChange` instead of `defaultOpen={index}`.

## Consequences

- One more breaking migration in 0.4.0, listed in the release note table.
- JSX is longer for a single button, and a part wrapped in the app's own component is not found (parts are matched by type).
- Rejected: loose children as content with an optional `X.Content` (two ways to write the same thing); slot props (the naming drift this removes); `side="left|right"` (breaks in right-to-left).
