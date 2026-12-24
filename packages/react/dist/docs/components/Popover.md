# Popover

Group: Overlays

Import: `import { Popover } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface PopoverProps {
  align?: 'start' | 'end';
  /** `Popover.Trigger` and `Popover.Content`. */
  children?: ReactNode;
  defaultOpen?: boolean;
  label?: string;
  /** Controlled state. The popover asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  openOn?: 'click' | 'hover';
  width?: number | string;
  onClose?: () => void;
  onOpen?: () => void;
}
```

Floating panel anchored under a trigger, for small forms and details. It is `Anchor` with the Grid box (border, padding, shadow); use `Anchor` to build a panel with another look.

- Parts as children: `Popover.Trigger` (the one element that opens it; the same part as `Anchor.Trigger`) and `Popover.Content` (flat exports `PopoverTrigger`, `PopoverContent`). Props: `label` (dialog name), `align` (`start` or `end`), `width` (default 260px). `defaultOpen` starts it open. `open` with `onOpen` and `onClose` controls it; they run when the user asks, not when `open` changes from outside. A ref gives `open()` and `close()` too.
- `openOn: 'hover'` turns it into a hover card: opens after 300ms on hover, or at once on focus, for previews only.
- Opening by click moves focus into the panel (the first control, or the panel itself). Esc, an outside click or Tab out of it closes it and focus returns to the trigger.
- When the panel does not fit below in the window it opens above, and it shifts sideways to stay inside (see `Anchor`).
- The trigger's own `onClick` still runs; call `preventDefault()` in it to keep the popover from toggling.

Do: keep it to one short task.
Don't: put essential information only in a hover card.
