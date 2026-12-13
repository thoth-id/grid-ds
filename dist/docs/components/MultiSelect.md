# MultiSelect

Group: Forms

Import: `import { MultiSelect } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface MultiSelectProps extends FieldProps {
  options: MultiSelectOption[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (values: string[]) => void;
  /** Let people add values that are not in `options` */
  creatable?: boolean;
  /** Most values that can be selected */
  max?: number;
  placeholder?: string;
  emptyText?: string;
  disabled?: boolean;
  defaultOpen?: boolean;
  id?: string;
}
```

A tags input. Chosen values are square tags with a remove button inside the field; typing filters a list.

- `options` are `{value, label}`. `value`/`defaultValue` are arrays of values. `onChange(values)` gets the new array.
- Enter adds the highlighted option. Arrow keys move, Escape closes. Backspace on an empty input removes the last tag.
- Filtering ignores case and accents: "juri" finds "Jurídico". Chosen options leave the list.
- `creatable` adds a `Create "text"` row; Enter or comma creates the value.
- `max` stops adding once reached.
- `label`, `hint`, `error`, `placeholder`, `emptyText`, `disabled`, `defaultOpen`.
- Adds and removals are announced to screen readers.

Do: use it when people pick several values from a known set.
Don't: use it for fewer than four options; use checkboxes.
