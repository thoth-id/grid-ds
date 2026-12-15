import type { IconName } from '../../../core/lib/icons';
import { cx, omit } from '../../../core/lib/utils';
import { useControlled } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { React, h, useEffect, useId, useRef } from '../../shared/react';
import type { ButtonHTMLAttributes, ReactElement, SyntheticEvent } from 'react';

export interface HoldButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean, how: 'press' | 'latch' | 'hold' | 'cancel') => void;
  holdThreshold?: number;
  releaseDelay?: number;
  icon?: IconName;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

type HoldHow = 'press' | 'latch' | 'hold' | 'cancel';

interface HoldState {
  on: boolean;
  down: boolean;
  was: boolean;
  at: number;
  skip: boolean;
  rel: number;
  wait: boolean;
  end: ((cancel: boolean) => void) | null;
  p: HoldButtonProps;
}

function HoldButton(p: HoldButtonProps): ReactElement {
  const t = useT(), auto = useId();
  const [on, setOn] = useControlled(p.pressed, !!p.defaultPressed);
  const st = useRef<HoldState>({ on: on, down: false, was: false, at: 0, skip: false, rel: 0, wait: false, end: null, p: p });
  const s = st.current;
  s.on = on; s.p = p;
  const threshold = p.holdThreshold != null ? p.holdThreshold : 300, delay = p.releaseDelay || 0;
  function set(v: boolean, how: HoldHow) {
    s.on = v;
    setOn(v);
    if (p.onPressedChange) p.onPressedChange(v, how);
  }
  function start() {
    if (s.down) return;
    clearTimeout(s.rel); s.wait = false;
    s.down = true; s.was = s.on; s.at = Date.now();
    if (!s.on) set(true, 'press');
  }
  function end(cancel: boolean) {
    if (!s.down) return;
    s.down = false;
    if (s.was) { if (!cancel) set(false, 'latch'); return; }
    if (cancel) { set(false, 'cancel'); return; }
    if (Date.now() - s.at < threshold) { if (p.onPressedChange) p.onPressedChange(true, 'latch'); return; }
    if (delay > 0) { s.wait = true; s.rel = setTimeout(() => { s.wait = false; set(false, 'hold'); }, delay); }
    else set(false, 'hold');
  }
  s.end = end;
  useEffect(() => {
    function release() { if (s.down && s.end) s.end(true); }
    function hidden() { if (document.visibilityState === 'hidden') release(); }
    window.addEventListener('blur', release);
    document.addEventListener('visibilitychange', hidden);
    return () => {
      window.removeEventListener('blur', release);
      document.removeEventListener('visibilitychange', hidden);
      clearTimeout(s.rel);
      const cb = s.p.onPressedChange;
      if (cb && s.wait) cb(false, 'hold');
      else if (cb && s.down && !s.was) cb(false, 'cancel');
  };
  }, []);
  function chain<E extends SyntheticEvent<HTMLButtonElement>>(name: string, user: ((e: E) => void) | undefined, fn: (e: E) => void) {
    return (e: E) => {
      if (user) user(e);
      if (!e.defaultPrevented || name !== 'onPointerDown' && name !== 'onKeyDown') fn(e);
    };
  }
  const rest = omit(p, ['pressed', 'defaultPressed', 'onPressedChange', 'holdThreshold', 'releaseDelay', 'icon', 'variant', 'size', 'className', 'children', 'disabled', 'onPointerDown', 'onPointerUp', 'onPointerCancel', 'onKeyDown', 'onKeyUp', 'onBlur']);
  const props: ButtonHTMLAttributes<HTMLButtonElement> = {
    type: 'button', ...rest,
    className: cx('gds-btn gds-hold', 'gds-btn--' + (p.variant || 'secondary'), 'gds-btn--' + (p.size || 'md'), p.className, !p.children && 'gds-btn--icon'),
    disabled: p.disabled, 'aria-pressed': on, 'aria-describedby': auto,
    onPointerDown: chain('onPointerDown', p.onPointerDown, (e) => {
      if (e.button !== 0 || p.disabled) return;
      if (e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) {} }
      start();
    }),
    onPointerUp: chain('onPointerUp', p.onPointerUp, () => { if (s.down) { s.skip = true; setTimeout(() => { s.skip = false; }, 0); } end(false); }),
    onPointerCancel: chain('onPointerCancel', p.onPointerCancel, () => { end(true); }),
    onKeyDown: chain('onKeyDown', p.onKeyDown, (e) => {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault();
      if (!e.repeat && !p.disabled) start();
    }),
    onKeyUp: chain('onKeyUp', p.onKeyUp, (e) => {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault();
      end(false);
    }),
    onBlur: chain('onBlur', p.onBlur, () => { if (s.down) end(true); }),
    onClick: () => {
      if (s.skip) { s.skip = false; return; }
      if (!p.disabled) set(!s.on, 'latch');
    }
  };
  return h(React.Fragment, null,
    h('button', props,
      p.icon && h(Icon, { name: p.icon }),
      p.children),
    h('span', { id: auto, className: 'gds-sr' }, t('hold.help')));
}

export { HoldButton };
