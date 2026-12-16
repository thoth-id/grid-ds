# Accordion

Group: Layout

Import: `import { Accordion } from '@thoth-dev/grid-ds';`

Stack of sections that open and close, split by `line`; also covers a single collapsible.

- `items`: `{value, title, content, disabled?}[]`. `type`: `single` (default, one open) or `multiple`.
- `value`/`defaultValue` (a string, or an array for `multiple`), `onValueChange`.
- Opens with a 120ms height change; the caret turns.

Do: use for FAQs and optional settings.
Don't: hide information most people need; show it.
