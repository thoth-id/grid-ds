# HoverCard

Group: Overlays

Import: `import { HoverCard } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface HoverCardProps {
  trigger: React.ReactElement;
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  openDelay?: number;
  closeDelay?: number;
  align?: 'start' | 'end';
  width?: number | string;
  className?: string;
}
```

A square card that previews a link or a name when the pointer rests on it or it gets keyboard focus.

- `trigger` must be focusable (a link or a button). `children` is the card content.
- `openDelay` (default 700ms) and `closeDelay` (default 300ms). The card stays open while the pointer is over it or focus is inside it. Escape closes it.
- Touch does not open it, and it is not announced as a dialog, so never put essential information or the only way to an action in it. Everything in it must also exist on the page the trigger leads to.
- `align="end"`, `width` (default 280px), `open` / `defaultOpen` / `onOpenChange`.

Do: use it for profile and record previews.
Don't: put forms or required details in it; use `Popover`.
