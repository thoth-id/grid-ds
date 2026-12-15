# Toggle

Group: Actions

Import: `import { Toggle } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface ToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  pressed?: boolean;
  defaultPressed?: boolean;
  onChange?: (pressed: boolean) => void;
  icon?: IconName;
  size?: ButtonProps['size'];
}
```

Button that stays pressed or not; pressed shows `surface-pressed` with an `ink` border.

- `pressed`/`defaultPressed`, `onChange(pressed)`, `icon`, `size`, children for the label. Icon-only needs `aria-label`.

Do: use for view options in toolbars.
Don't: use for settings; use `Input.Switch`.
