# Tooltip

Group: Overlays

Import: `import { Tooltip } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface TooltipProps {
  children: ReactElement;
  content: ReactNode;
  defaultOpen?: boolean;
  delay?: number;
  /** Controlled state. The tooltip asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  /** `right` opens on the left when it does not fit */
  side?: 'top' | 'bottom' | 'right';
  onClose?: () => void;
  onOpen?: () => void;
}
```

Short `ink` label that names a control on hover or focus.

- `children`: one focusable element. `content`: a few words. `side`: `top` (default), `bottom` or `right` (beside the element, as in the `Sidebar` rail). `delay` in ms (400). `defaultOpen` starts it open. `open` with `onOpen` and `onClose` controls it; they run when the user asks, not when `open` changes from outside. A ref gives `open()` and `close()` too.
- It renders in `document.body`, so a parent with `overflow: hidden` does not clip it. When its `side` has no room, it opens on the other side, and it shifts sideways to stay 8px inside the window. It copies `data-gds-theme` and `data-gds-density` from the nearest ancestor of the trigger that sets them, so a themed section still applies.

Do: use it for icon-only buttons.
Don't: put anything interactive or essential in it.
