# Input.Color

Group: Forms

Import: `import { InputColor } from '@thoth-dev/grid-ds';`

Colour field that opens a saturation and brightness area, a hue bar, preset swatches and a hex input. Also exported as `InputColor`.

- `value`/`defaultValue` are `#rrggbb` strings (default `#111111`). `onValueChange(hex)` gets the lower-case hex while dragging, typing or picking a swatch.
- `presets`: array of hex colours (8 fit one row). The selected preset shows a check mark; only keyboard focus draws a ring.
- Keyboard: Down arrow opens, arrows move the area and hue thumbs (Shift for bigger steps), Esc closes. The hex input accepts values with or without `#`.
- `ref` goes to the trigger button. `name` submits the hex through a hidden input.
- `required` is exposed to assistive technology (`aria-required`) and to `Form`, not enforced by native browser validation.
- `locked` keeps focus and `aria-readonly` but the popover does not open and nothing changes; the value is still submitted.
- `prefix`, `suffix`, `size`, `label`, `hint`, `error` work as on Input.
- `defaultOpen` starts it open. `open` with `onOpen` and `onClose` controls it; they run when the user asks, not when `open` changes from outside. `ref` stays on the field, so there is no `open()` handle. A locked or disabled field shows closed; when `open` is controlled, close it from the parent too.

Do: use it for user content (labels, tags, charts).
Don't: let users recolour the interface itself; Grid stays neutral.
