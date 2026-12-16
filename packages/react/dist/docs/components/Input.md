# Input

Group: Forms

Import: `import { Input } from '@thoth-dev/grid-ds';`

Text field with label, hint and error built in. `Input` is plain text; every other kind of field is a variation, `Input.Email`, `Input.Password`, `Input.Search`, `Input.Tel`, `Input.Url`, `Input.TextArea` (here), `Input.Number`, `Input.OTP` and `Input.Mask`, plus the choice and picker variations `Input.Checkbox`, `Input.Choice`, `Input.Color`, `Input.Combobox`, `Input.Date`, `Input.DateRange`, `Input.File`, `Input.MultiSelect`, `Input.Photo`, `Input.Radio`, `Input.Select`, `Input.Slider`, `Input.Switch` and `Input.Time` (own pages). Each is also exported with the prefix (`InputEmail`, `InputPassword`...) for Server Components, where `Input.X` does not work.

Common props are the same on every variation:
- `label`, `hint`, `error`: `error` replaces the hint, turns the border `danger` and sets `aria-invalid`.
- `prefix`, `suffix` (text variations except `Input.TextArea`, plus `Select`, `Combobox`, `Date`, `DateRange`, `Time`, `Color`, `Number` and `Mask`): text or a node joined to the box (units, currency, a `Button`).
- `value`, `defaultValue`, `onValueChange(value)`: without `value` the field keeps its own state. `onChange(event)` is the native event, on text variations only.
- `name`, `id`, `placeholder`, `autoComplete`, `autoFocus`, `onBlur`, `onFocus`, `onKeyDown`, `aria-label`, `data-testid`.
- `size`: `sm`, `md` or `lg`, the scale of `Button`. `md` follows the density; in the App variant text is 16px so iOS does not zoom.
- `className` and `style` go to the outer wrapper. `ref` points to the native element.
- `maxLength` and `minLength` on `Input`, `Input.Password`, `Input.Search` and `Input.TextArea`. Not on `Input.Email`, `Input.Url` or `Input.Tel`: use `validate` or a mask.
- `nativeProps`: rare native attributes (`inputMode`, `enterKeyHint`, `pattern`, `form`, `tabIndex`, `aria-*`, `data-*`, `onPaste`...). An `aria-describedby` there is joined with the hint or error id, not replaced. A prop never lives in both places: repeating a top-level prop inside `nativeProps` is a type error, and so is `type` on `Input`.

States:
- `required` sets `required` and `aria-required`.
- `disabled`: faded, not focusable, not submitted.
- `locked`: the value cannot change but the field keeps focus, can be selected and copied, and is submitted. It has no edit border and a neutral background, and sets `aria-readonly`. Use it instead of `readOnly`, which looks editable.

Variations:
- `Input.Email`: email keyboard, `autoComplete="email"`, shows a message after blur when the address is not valid. `multiple` accepts a comma list.
- `Input.Password`: a button shows or hides the text.
- `Input.Search`: magnifier, a clear button once there is text, and Esc clears.
- `Input.Tel`: Brazilian phone, value is the digits only, `showCountryCode` adds a fixed `+55`. A `mask` prop replaces the default `phone` mask.
- `Input.Url`: url keyboard and a message after blur when the address has no scheme.
- `Input.TextArea`: several lines (`rows` in `nativeProps`, default 4), resizes vertically only.

In a `Form`: an `Input.X` with a `name` registers itself with the enclosing form (see `Form`). It also takes `required`, `minLength`, `maxLength`, `min` and `max` as form rules, and `validate(value, values)` for a check that may be async: return the message, or nothing when valid. Outside a `Form` the field works alone and `validate` is ignored.

Do: write errors that say what to do. Put a unit or action next to it with `Group`.
Don't: use placeholder text as the label.
