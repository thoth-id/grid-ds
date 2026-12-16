# ToggleGroup

Group: Actions

Import: `import { ToggleGroup } from '@thoth-dev/grid-ds';`

Joined toggles; several can be on (filters) or just one with `type="single"`.

- `items`: `{value, label?, icon?, aria-label?, disabled?}[]`, `type`: `multiple` (default) or `single`, `value`/`defaultValue`, `onValueChange`, `label`, `size`.

Do: use for filters and formatting options.
Don't: use `single` when one must always be on; use `SegmentedControl`.
