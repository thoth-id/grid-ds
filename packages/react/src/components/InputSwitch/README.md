# Input.Switch

Square toggle for a setting that takes effect immediately. Also exported as `InputSwitch`. Its preview is the one of `Input.Checkbox`.

- `value`/`defaultValue` are booleans; `onValueChange(boolean)`. `label` goes next to the switch (or use `aria-label`).
- A `role="switch"` button; Space and Enter toggle it. `ref` points to the button.
- `name` adds a hidden input with `on` only while the switch is on, like a checkbox (`nativeProps={{ value }}` changes it).
- The touch target is at least 24px tall in every density (44px in App), through an invisible hit area, so the drawn size stays 32 by 18.
- `locked` keeps focus and `aria-readonly` but ignores clicks and keys.
- The focus ring goes around the whole row (switch and label), inside it, with 4px by 8px of padding and an equal negative margin.

Do: label the setting, not the state ("Notifications", not "On").
Don't: use it inside a form that needs a Save button; use `Input.Checkbox`.
