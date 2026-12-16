# Popover

Group: Overlays

Import: `import { Popover } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface PopoverProps {
  align?: 'start' | 'end';
  children?: ReactNode;
  defaultOpen?: boolean;
  label?: string;
  openOn?: 'click' | 'hover';
  trigger: ReactElement;
  width?: number | string;
}
```

Floating panel anchored under a trigger, for small forms and details.

- `trigger` (an element), `children` (content), `label` (dialog name), `align` (`start` or `end`), `width` (default 260px). `defaultOpen` starts it open.
- `openOn: 'hover'` turns it into a hover card: opens after 300ms on hover or focus, for previews only.
- Opening by click moves focus into the panel (the first control, or the panel itself). Esc, an outside click or Tab out of it closes it and focus returns to the trigger.
- The trigger's own `onClick` still runs; call `preventDefault()` in it to keep the popover from toggling.

Do: keep it to one short task.
Don't: put essential information only in a hover card.
