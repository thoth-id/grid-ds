# Combobox

Group: Forms

Import: `import { Combobox } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface ComboboxProps extends FieldProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  emptyText?: string;
  disabled?: boolean;
  defaultOpen?: boolean;
  defaultQuery?: string;
  id?: string;
}
```

Autocomplete: a text field that filters a list of options as you type.

- `options`: `{value, label, disabled?}[]`, `value`/`defaultValue`, `onChange(value)`.
- Matching ignores case and accents ("sao" finds "São Paulo") and bolds the matched part.
- `placeholder`, `emptyText` (default "No results"), `label`, `hint`, `error`, `disabled`.
- Keyboard: Down opens, arrows move, Enter picks, Esc closes, then clears.
- For server search, filter `options` yourself on change; the component shows what it gets.

Do: use when there are more than about 12 options.
Don't: use for 2 to 5 options; use `RadioGroup` or `SegmentedControl`.
