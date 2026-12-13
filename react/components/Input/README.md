# Input

Single-line text field with label, hint and error built in.

- `label`, `hint`, `error`: `error` replaces the hint, turns the border `danger` and sets `aria-invalid`.
- `prefix`, `suffix`: text or a node joined to the field (units, currency, a `Button`).
- Takes every native input prop (`type`, `placeholder`, `value`, `onChange`...).
- Height follows the density; in the App variant text is 16px so iOS does not zoom.

Do: write errors that say what to do. Put a unit or action next to it with `Group`.
Don't: use placeholder text as the label.
