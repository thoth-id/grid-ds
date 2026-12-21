# HoverCard

Group: Overlays

Import: `import { HoverCard } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface HoverCardProps {
  align?: 'start' | 'end';
  children: ReactNode;
  className?: string;
  closeDelay?: number;
  defaultOpen?: boolean;
  /** Controlled state. The card asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  openDelay?: number;
  trigger: ReactElement;
  width?: number | string;
  onClose?: () => void;
  onOpen?: () => void;
}
```

A square card that previews a link or a name when the pointer rests on it or it gets keyboard focus.

- `trigger` must be focusable (a link or a button). `children` is the card content.
- `openDelay` (default 700ms) and `closeDelay` (default 300ms). The card stays open while the pointer is over it or focus is inside it. Escape closes it. Only one is open at a time: opening one closes the others at once (a controlled card gets `onClose` and closes when its `open` turns false).
- Touch does not open it, and it is not announced as a dialog, so never put essential information or the only way to an action in it. Everything in it must also exist on the page the trigger leads to.
- `align="end"`, `width` (default 280px), `open` / `defaultOpen` / `onOpen` / `onClose` and a ref with `open()` and `close()`.

Do: use it for profile and record previews.
Don't: put forms or required details in it; use `Popover`.
