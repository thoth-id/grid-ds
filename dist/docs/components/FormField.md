# FormField

Group: Forms

Import: `import { FormField } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface FormFieldProps {
  name: string;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  rules?: FormRules;
  id?: string;
  disabled?: boolean;
  /** A render function, or one Grid control (Input, Textarea, Select, NativeSelect, Combobox, Checkbox, Switch, RadioGroup, SegmentedControl, Slider, NumberInput, MultiSelect, DatePicker, TimePicker, MaskedInput, CpfInput, CnpjInput, PhoneInput, CepInput) */
  children: ((field: FormFieldRenderProps) => React.ReactNode) | React.ReactElement;
}
```

One field of a `Form`: label, hint, error, and the control wired to the form state.

```js
h(FormField, { name: 'age', label: 'Age', rules: { required: true, min: 18 } }, h(NumberInput))
```

`children` is either a Grid control element, which `FormField` clones with `id`, `name`, `value`, `onChange`, `onBlur`, `disabled`, `label`, `hint` and `error`, or a render function.

Controls it knows: `Input`, `Textarea`, `NativeSelect`, `Select`, `Combobox`, `Checkbox`, `Switch`, `RadioGroup`, `SegmentedControl`, `Slider`, `ToggleGroup`, `ChoiceCards`, `NumberInput`, `MultiSelect`, `DatePicker`, `TimePicker`, `ColorPicker`, `InputOTP` and, from the Brazilian part, `MaskedInput`, `CpfInput`, `CnpjInput`, `PhoneInput` and `CepInput` (they take the raw value through `onValueChange`). Checkbox, switch and radio group show the `label` themselves; for them `FormField` adds the hint and error below. An unknown component gets `value`, `onChange`, `onBlur`, `label`, `hint` and `error`, and must draw them.

Render function: `({ value, onChange, onBlur, error, id, name, disabled, invalid, describedBy }) => node`. `onChange` takes an event or a value. `FormField` draws the label, hint and error around what you return; put `id` on the control and `describedBy` in `aria-describedby`. Use it for native elements and custom controls (see `useFormContext`). A Grid `Input` inside a render function ignores `aria-describedby`; pass the element directly instead.

`rules`:
- `required`: `true` or a message. Empty text, `null`, `false` and empty lists fail, so a checkbox must be checked.
- `minLength`, `maxLength`, `min`, `max`: a number, or `{ value, message }`. `min` and `max` also compare ISO date strings.
- `pattern`: a `RegExp`, or `{ value, message }`. `email`: `true` or a message.
- `validate(value, values)`: return the error message, or nothing when valid. May return a promise. It waits 300ms after the last change (at once on blur and on submit), only runs when the other rules pass, and only the latest call counts, so a slow earlier answer is dropped. While it runs the hint reads "Checking...".
- Empty values skip every rule except `required`.

Names must be unique in a form. Built-in messages are translated with `GridProvider`; messages in `rules` are yours to translate.
