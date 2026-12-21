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

Button that stays pressed or not; pressed is a solid `primary` fill with `on-primary` text that darkens on hover like a primary `Button`. In a `ToggleGroup` or `Toolbar`, two neighbouring pressed toggles keep a 1px `bg` divider between them.

- `pressed`/`defaultPressed`, `onPressedChange(pressed)`, `icon`, `size`, children for the label. Icon-only needs `aria-label`.

Do: use for view options in toolbars.
Don't: use for settings; use `Input.Switch`.
