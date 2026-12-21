# HoldButton

Group: Actions

Import: `import { HoldButton } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface HoldButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  defaultPressed?: boolean;
  holdThreshold?: number;
  icon?: IconName;
  pressed?: boolean;
  /** Icon name shown instead of `icon` while the button is pressed */
  pressedIcon?: IconName;
  releaseDelay?: number;
  size?: HoldButtonSize;
  tone?: ActionTone;
  variant?: HoldButtonVariant;
  onPressedChange?: (pressed: boolean, how: HoldButtonHow) => void;
}
```

Button that you tap to latch on or off, or hold to keep on only while pressed: push-to-talk, hold to record.

- `pressed`/`defaultPressed`, `onPressedChange(pressed, how)` where `how` is `'press'`, `'latch'`, `'hold'` or `'cancel'`.
- It turns on at once when pressed (`true, 'press'`), so a push-to-talk never loses the first word. Release before `holdThreshold` (default 300ms) and it stays on as a latch (`true, 'latch'`, no flicker). Release after it and it turns off, after `releaseDelay` ms (default 0, use it to avoid clipping the end of a word), with `false, 'hold'`. Pressing a latched button turns it off on release (`false, 'latch'`).
- Keyboard: Space and Enter follow the same rules on keydown and keyup; key repeat is ignored. Losing focus, a window blur, a hidden tab or unmounting ends a hold, and cancelling a press turns the button back off at once with `false, 'cancel'` (a latched button stays on).
- Your own `onPointerDown`, `onPointerUp`, `onPointerCancel`, `onKeyDown`, `onKeyUp` and `onBlur` run first, then the button's. Calling `preventDefault()` in your `onPointerDown` or `onKeyDown` stops the press.
- Pointer capture keeps the hold when the pointer slides off; `touch-action` is `none` so touch does not scroll.
- Off is outlined (`secondary`); pressed is a solid `primary` fill with `on-primary` text (`danger` with `tone="danger"`) and `aria-pressed`, and it darkens on hover like a primary `Button`. Only focus draws a line; a hint about tap and hold is read by screen readers.
- `icon`, children for the label, `variant` (`secondary`, the default, or `ghost`), `tone` and `size` like `Button`. `pressedIcon` replaces `icon` while the button is pressed (`mic` then `graphic_eq`). Icon-only (no children) is square like `IconButton` and needs `aria-label`.

Do: show the state in text too ("Live", "Recording") near the button.
Don't: use it for settings or toggles that nobody holds; use `Toggle` or `Input.Switch`.
