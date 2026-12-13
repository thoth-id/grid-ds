# Popover

Group: Overlays

Import: `import { Popover } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface PopoverProps { trigger: React.ReactElement; label?: string; align?: 'start' | 'end'; width?: number | string; openOn?: 'click' | 'hover'; defaultOpen?: boolean; children?: React.ReactNode }
```

Floating panel anchored under a trigger, for small forms and details.

- `trigger` (an element), `children` (content), `label` (dialog name), `align` (`start` or `end`), `width` (default 260px).
- `openOn: 'hover'` turns it into a hover card: opens after 300ms on hover or focus, for previews only.
- Esc or an outside click closes it.

Do: keep it to one short task.
Don't: put essential information only in a hover card.
