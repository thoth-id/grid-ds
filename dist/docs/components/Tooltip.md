# Tooltip

Group: Overlays

Import: `import { Tooltip } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface TooltipProps { content: React.ReactNode; side?: 'top' | 'bottom'; delay?: number; defaultOpen?: boolean; children: React.ReactElement }
```

Short `ink` label that names a control on hover or focus.

- `children`: one focusable element. `content`: a few words. `side`: `top` (default) or `bottom`. `delay` in ms (400).

Do: use it for icon-only buttons.
Don't: put anything interactive or essential in it.
