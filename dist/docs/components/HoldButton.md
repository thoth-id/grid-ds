# HoldButton

Group: Actions

Import: `import { HoldButton } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface HoldButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean, how: 'press' | 'latch' | 'hold') => void;
  holdThreshold?: number;
  releaseDelay?: number;
  icon?: IconName;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}
```

Button that you tap to latch on or off, or hold to keep on only while pressed: push-to-talk, hold to record.

- `pressed`/`defaultPressed`, `onPressedChange(pressed, how)` where `how` is `'press'`, `'latch'` or `'hold'`.
- It turns on at once when pressed (`true, 'press'`), so a push-to-talk never loses the first word. Release before `holdThreshold` (default 300ms) and it stays on as a latch (`true, 'latch'`, no flicker). Release after it and it turns off, after `releaseDelay` ms (default 0, use it to avoid clipping the end of a word), with `false, 'hold'`. Pressing a latched button turns it off on release (`false, 'latch'`).
- Keyboard: Space and Enter follow the same rules on keydown and keyup; key repeat is ignored. Losing focus ends a hold; cancelling a press turns the button back off.
- Pointer capture keeps the hold when the pointer slides off; `touch-action` is `none` so touch does not scroll.
- Pressed shows a `primary` fill with `on-primary` text and `aria-pressed`; a hint about tap and hold is read by screen readers.
- `icon`, children for the label, `variant` and `size` like `Button`. Icon-only needs `aria-label`.

Do: show the state in text too ("Live", "Recording") near the button.
Don't: use it for settings or toggles that nobody holds; use `Toggle` or `Input.Switch`.
