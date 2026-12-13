# RadioGroup

One choice from 2 to 5 visible options. The only round shape in the system (`radius-round`), because round is what tells a radio from a checkbox.

- `options`: `{value, label, disabled?}[]`, `value`/`defaultValue`, `onChange`, `label` (legend), `orientation`.
- Native radios in a fieldset: arrow keys move between options.

Do: pick a sensible default.
Don't: use for more than 5 options; use `Select`.
