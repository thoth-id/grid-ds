import { React, useEffect, useState } from './react';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : React.useLayoutEffect;

function useDismiss(ref: { current: Node | null }, open: boolean, close: () => void): void {
  useEffect(function () {
    if (!open) return;
    function onDown(e: PointerEvent) { if (ref.current && e.target instanceof Node && !ref.current.contains(e.target)) close(); }
    document.addEventListener('pointerdown', onDown);
    return function () { document.removeEventListener('pointerdown', onDown); };
  }, [open]);
}

function useControlled<T>(value: T | undefined, initial: T): [T, (v: T) => void] {
  const st = useState(initial);
  const ctl = value !== undefined;
  return [ctl ? value : st[0], function (v) { if (!ctl) st[1](v); }];
}

function useRoving<V extends string | number>(items: { value: V; disabled?: boolean }[], value: V | null | undefined, pick: (value: V) => void): (e: React.KeyboardEvent<HTMLElement>) => void {
  return function (e) {
    const en = items.filter(function (t) { return !t.disabled; });
    const i = en.findIndex(function (t) { return t.value === value; });
    let n: { value: V; disabled?: boolean } | undefined;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = en[(i + 1) % en.length];
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = en[(i - 1 + en.length) % en.length];
    else if (e.key === 'Home') n = en[0];
    else if (e.key === 'End') n = en[en.length - 1];
    if (!n) return;
    e.preventDefault();
    pick(n.value);
    const b = e.currentTarget.querySelector<HTMLElement>('[data-v="' + n.value + '"]');
    if (b) b.focus();
  };
}

export { useControlled, useDismiss, useIsoLayoutEffect, useRoving };
