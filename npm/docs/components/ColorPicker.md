# ColorPicker

Group: Forms

Import: `import { ColorPicker } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface ColorPickerProps extends FieldProps {
  /** #rrggbb */
  value?: string;
  defaultValue?: string;
  onChange?: (hex: string) => void;
  presets?: string[];
  disabled?: boolean;
  defaultOpen?: boolean;
  id?: string;
}
```

Colour field that opens a saturation and brightness area, a hue bar, preset swatches and a hex input.

- `value`/`defaultValue` as `#rrggbb`, `onChange(hex)`, `presets` (array of hex, 8 fit one row), `label`, `hint`, `error`, `disabled`.
- Keyboard: arrows move the area and hue thumbs (Shift for bigger steps); the hex input accepts values with or without `#`.

Do: use for user content (labels, tags, charts).
Don't: let users recolour the interface itself; Grid stays neutral.
