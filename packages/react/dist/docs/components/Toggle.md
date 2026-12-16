# Toggle

Group: Actions

Import: `import { Toggle } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface ToggleProps extends ToggleButtonAttributes {
  defaultPressed?: boolean;
  icon?: IconName;
  pressed?: boolean;
  size?: ButtonProps['size'];
  onPressedChange?: (pressed: boolean) => void;
}
```

Button that stays pressed or not; pressed shows `surface-pressed` with an `ink` border.

- `pressed`/`defaultPressed`, `onPressedChange(pressed)`, `icon`, `size`, children for the label. Icon-only needs `aria-label`.

Do: use for view options in toolbars.
Don't: use for settings; use `Input.Switch`.
