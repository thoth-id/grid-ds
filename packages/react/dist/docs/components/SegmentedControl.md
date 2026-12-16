# SegmentedControl

Group: Actions

Import: `import { SegmentedControl } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface SegmentedControlProps {
  className?: string;
  defaultValue?: string;
  items: SegmentedItem[];
  label?: string;
  value?: string;
  onValueChange?: (value: string) => void;
}
```

Joined row of 2 to 5 mutually exclusive options that switch a view immediately.

- `items`: `{value, label, disabled?}[]`, `value`/`defaultValue`, `onValueChange`, `label` (for screen readers).
- A `radiogroup`: arrow keys move the selection.

Do: use for view modes, periods, filters with few values.
Don't: use for navigation between pages; use `Tabs`.
