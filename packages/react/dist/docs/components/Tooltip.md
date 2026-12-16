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
  side?: 'top' | 'bottom';
}
```

Short `ink` label that names a control on hover or focus.

- `children`: one focusable element. `content`: a few words. `side`: `top` (default) or `bottom`. `delay` in ms (400). `defaultOpen` starts it open.
- It renders in `document.body`, so a parent with `overflow: hidden` does not clip it. It copies `data-gds-theme` and `data-gds-density` from the nearest ancestor of the trigger that sets them, so a themed section still applies.

Do: use it for icon-only buttons.
Don't: put anything interactive or essential in it.
