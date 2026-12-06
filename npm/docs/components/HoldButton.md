# HoldButton

Group: Actions

Import: `import { HoldButton } from '@geisonjr/grid';`

Props:

```ts
export interface HoldButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean, how: 'latch' | 'hold') => void;
  holdThreshold?: number;
  releaseDelay?: number;
  icon?: IconName;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}
```

Button that you tap to latch on or off, or hold to keep on only while pressed: push-to-talk, hold to record.

- `pressed`/`defaultPressed`, `onPressedChange(pressed, how)` where `how` is `'latch'` or `'hold'`.
- Release before `holdThreshold` (default 300ms) toggles the latch. Keep pressing past it and the button turns on as a hold, then off when you release, after `releaseDelay` ms (default 0, use it to avoid clipping the end of a word). Pressing a latched button always turns it off on release.
- Keyboard: Space and Enter follow the same rules on keydown and keyup; key repeat is ignored. Losing focus ends a hold.
- Pointer capture keeps the hold when the pointer slides off; `touch-action` is `none` so touch does not scroll.
- Pressed shows a `primary` fill with `on-primary` text and `aria-pressed`; a hint about tap and hold is read by screen readers.
- `icon`, children for the label, `variant` and `size` like `Button`. Icon-only needs `aria-label`.

Do: show the state in text too ("Live", "Recording") near the button.
Don't: use it for settings or toggles that nobody holds; use `Toggle` or `Switch`.
