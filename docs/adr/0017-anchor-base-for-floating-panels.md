# 0017. Anchor, one public base for floating panels

- Status: Accepted
- Date: 2026-12-20

## Context

Thirteen React components and their GPUI twins open a panel next to an element: menus, Popover, NotificationCenter and the picker inputs. Each wired its own open state, dismissal and focus rules, so fixes landed in one component and not the others (closing when focus leaves reached DropdownMenu and ContextMenu first). Panels were placed by CSS only and were cut off near the edge of the viewport or window. Apps that need a floating panel with their own look had no way to get the same behaviour.

## Decision

One base, `Anchor`, owns everything a floating panel does, in React (`packages/react/src/shared/anchor.ts`) and GPUI (`Layer` in `open.rs`):

- Open state controlled and uncontrolled, plus an `OpenHandle` ref (ADR 0009).
- Dismissal: Escape, a press outside, and focus moving outside the trigger and panel. A dismissal from outside never moves focus back.
- Focus: into the panel when the user opened it, and back to the trigger on close only when focus was inside.
- Position: `side`, `align` and `offset`. A panel that does not fit flips to the opposite side and shifts to stay inside the viewport or window.

Every floating component is built on it. `Anchor` is also public and unstyled, with `Anchor.Trigger` and `Anchor.Content` parts (ADR 0010), so apps build their own panels with the same behaviour. `Popover` is `Anchor` plus the Grid box.

## Consequences

- A fix to dismissal, focus or position lands once and reaches every floating component in both packages.
- Panels near the edge open on the other side instead of being cut off. This changes where some panels open.
- `Anchor` and `Popover` overlap on purpose: `Popover` is the default, `Anchor` is for a custom look.
- A panel inside a container with `overflow: hidden` can still be clipped, because panels are not portaled.
- Rejected: a separate positioning dependency (Floating UI), because Grid has no runtime dependencies (ADR 0006). Rejected: keeping the base internal, because apps would copy the behaviour by hand.
