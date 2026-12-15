import { holdBlock } from '../../core/lib/hold';
import { useEffect } from './react';

// A touchmove listener must exist before the touch starts, or the browser sends the moves as non-cancelable.
function useHoldGuard(ref: { current: HTMLElement | null }): void {
  useEffect(function () {
    const el = ref.current;
    if (!el) return;
    el.addEventListener('touchmove', holdBlock, { passive: false });
    return function () { el.removeEventListener('touchmove', holdBlock); };
  }, []);
}

export { useHoldGuard };
