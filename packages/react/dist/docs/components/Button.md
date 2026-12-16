# Button

Group: Actions

Import: `import { Button } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: IconName;
  loading?: boolean;
  size?: ButtonSize;
  /** `danger` only for actions that cannot be undone */
  tone?: ActionTone;
  variant?: ButtonVariant;
}
```

Triggers an action; one `primary` per view, everything else `secondary` or `ghost`.

- `variant`: `primary` (main action, `primary` fill), `secondary` (default, `line-strong` outline), `ghost` (toolbars, tertiary).
- `tone`: `neutral` (default) or `danger`, only for actions that cannot be undone. `variant="primary" tone="danger"` is the solid red button; `secondary` and `ghost` with `tone="danger"` use red text, and a red border on `secondary`.
- `size`: `sm`, `md`, `lg`. Leave it unset to follow the density; set it only to match a neighbour.
- `loading` shows the square spinner and disables the button; keep the label, change it to the ongoing verb ("Saving"). Under `prefers-reduced-motion` the spinner keeps stepping, slower.
- `icon` puts a 16px glyph before the label. Icon-only buttons need `aria-label`.
- Takes every native button prop; `type` defaults to `button`.

Do: label with a verb ("Save", "Export CSV"). Join related buttons with `Group`.
Don't: use `tone="danger"` for "Cancel", or put two `primary` buttons side by side.
