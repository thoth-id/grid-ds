import { mobileSnapPx } from '../../../core/lib/layout';
import { cx } from '../../../core/lib/utils';
import { IconButton } from '../IconButton/IconButton';
import { useControlled } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { React, h, useEffect, useId, useRef, useState } from '../../shared/react';
import type { KeyboardEvent, PointerEvent, ReactElement, ReactNode } from 'react';

export interface BottomSheetProps {
  title?: string;
  label?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  snapPoints?: Array<string | number>;
  snap?: number;
  defaultSnap?: number;
  onSnapChange?: (index: number) => void;
  trigger?: ReactElement;
  footer?: ReactNode | ((close: () => void) => ReactNode);
  hideClose?: boolean;
  contained?: boolean;
  /** Adds padding to the body. */
  padded?: boolean;
  className?: string;
  children?: ReactNode | ((close: () => void) => ReactNode);
}

interface TriggerProps { onClick?: () => void; 'aria-haspopup'?: 'dialog' }
interface SheetDrag { y0: number; h0: number; list: number[]; lastY: number; lastT: number; v: number }

function BottomSheet(p: BottomSheetProps): ReactElement {
  const t = useT();
  const [open, setOpenRaw] = useControlled(p.open, !!p.defaultOpen);
  const [snap, setSnapRaw] = useControlled(p.snap, p.defaultSnap || 0);
  const [dragH, setDragH] = useState<number | null>(null);
  const overlay = useRef<HTMLDivElement>(null), panel = useRef<HTMLDivElement>(null), back = useRef<HTMLElement | SVGElement | null>(null), drag = useRef<SheetDrag | null>(null), moved = useRef(false), dragEnd = useRef(0), auto = useId();
  const snaps = p.snapPoints && p.snapPoints.length ? p.snapPoints : ['50%'];
  const idx = Math.max(0, Math.min(snaps.length - 1, snap));
  function setOpen(v: boolean) { setOpenRaw(v); if (p.onOpenChange) p.onOpenChange(v); }
  function setSnap(i: number) { setSnapRaw(i); if (p.onSnapChange) p.onSnapChange(i); }
  function close() { setOpen(false); }

  useEffect(function () {
    const pn = panel.current;
    if (!open || !pn) return;
    const active = document.activeElement;
    back.current = active instanceof HTMLElement || active instanceof SVGElement ? active : null;
    const f = pn.querySelector<HTMLElement>('[data-autofocus]');
    (f || pn).focus({ preventScroll: true });
    const root = document.documentElement, prev = root.style.overflow;
    if (!p.contained) root.style.overflow = 'hidden';
    return function () { root.style.overflow = prev; if (back.current && back.current.focus) back.current.focus(); };
  }, [open]);

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
    if (e.key !== 'Tab' || !panel.current) return;
    const f = panel.current.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select, textarea, a[href], [tabindex="0"]');
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function px(): { H: number; h: number; list: number[] } | null {
    if (!overlay.current || !panel.current) return null;
    const H = overlay.current.clientHeight, nat = panel.current.offsetHeight;
    return { H: H, h: panel.current.offsetHeight, list: snaps.map(function (s) { return mobileSnapPx(s, H, nat); }) };
  }
  function onDown(e: PointerEvent<HTMLDivElement>) {
    const tg = e.target instanceof Element ? e.target : null;
    if (e.button > 0 || (tg && tg.closest('button') && !tg.closest('[data-handle]'))) return;
    const m = px();
    if (!m) return;
    drag.current = { y0: e.clientY, h0: m.h, list: m.list, lastY: e.clientY, lastT: e.timeStamp, v: 0 };
    moved.current = false;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* synthetic or finished pointer */ }
  }
  function onMove(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    const dy = e.clientY - d.y0;
    if (Math.abs(dy) >= 4) moved.current = true;
    if (!moved.current) return;
    const dt = Math.max(e.timeStamp - d.lastT, 1);
    d.v = Math.max(-3, Math.min(3, (e.clientY - d.lastY) / dt));
    d.lastY = e.clientY; d.lastT = e.timeStamp;
    setDragH(Math.max(0, Math.min(Math.max(...d.list), d.h0 - dy)));
  }
  function onUp(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    drag.current = null;
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (err) { /* already released */ }
    if (!d || !moved.current) { setDragH(null); return; }
    dragEnd.current = performance.now();
    const cur = Math.max(0, Math.min(Math.max(...d.list), d.h0 - (e.clientY - d.y0)));
    const fin = cur - d.v * 120;
    let best = -1, bd = Math.abs(fin);
    d.list.forEach(function (s, i) { if (Math.abs(fin - s) < bd) { bd = Math.abs(fin - s); best = i; } });
    setDragH(null);
    if (best < 0) { close(); return; }
    if (best !== idx) setSnap(best);
  }
  function onCancel() { drag.current = null; setDragH(null); }
  function stepSnap(dir: number) {
    const n = Math.max(0, Math.min(snaps.length - 1, idx + dir));
    if (n !== idx) setSnap(n);
  }
  function onHandleKey(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === 'ArrowUp') { e.preventDefault(); stepSnap(1); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); stepSnap(-1); }
  }
  function onHandleClick() {
    if (performance.now() - dragEnd.current < 100) return;
    setSnap((idx + 1) % snaps.length);
  }

  const snapCss = snaps[idx];
  const height = dragH != null ? dragH + 'px' : snapCss === 'auto' ? 'auto' : typeof snapCss === 'number' ? snapCss + 'px' : snapCss;
  const resizable = snaps.length > 1;

  return h(React.Fragment, null,
    p.trigger && React.cloneElement(p.trigger as ReactElement<TriggerProps>, { onClick: function () { setOpen(true); }, 'aria-haspopup': 'dialog' }),
    open && h('div', {
      ref: overlay, className: cx('gds-mob-scrim', p.contained && 'is-contained'),
      onPointerDown: function (e: PointerEvent<HTMLDivElement>) { if (e.target === e.currentTarget) close(); }
    },
      h('div', {
        ref: panel, role: 'dialog', 'aria-modal': true, 'aria-labelledby': p.title ? auto + 't' : undefined, 'aria-label': p.title ? undefined : p.label,
        tabIndex: -1, className: cx('gds-mob-sheet', dragH != null && 'is-drag', p.className), style: { height: height }, onKeyDown: onKey
      },
        h('div', { className: 'gds-mob-sheet-head', onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onCancel },
          resizable
            ? h('button', {
              type: 'button', className: 'gds-mob-grab', 'data-handle': true, 'aria-label': t('mobile.sheet.resize', 'Resize sheet'),
              onClick: onHandleClick, onKeyDown: onHandleKey
            }, h('span', { className: 'gds-mob-grab-bar' }))
            : h('div', { className: 'gds-mob-grab', 'data-handle': true, 'aria-hidden': true }, h('span', { className: 'gds-mob-grab-bar' })),
          (p.title || p.hideClose !== true) && h('div', { className: 'gds-mob-sheet-bar' },
            p.title ? h('h2', { id: auto + 't', className: 'gds-mob-sheet-title' }, p.title) : h('span', { className: 'gds-mob-sheet-title' }),
            p.hideClose !== true && h(IconButton, { icon: 'close', variant: 'ghost', className: 'gds-mob-act', 'aria-label': t('mobile.sheet.close', 'Close'), onClick: close }))),
        h('div', { className: cx('gds-mob-sheet-body', p.padded && 'is-padded') }, typeof p.children === 'function' ? p.children(close) : p.children),
        p.footer && h('footer', { className: 'gds-mob-sheet-foot' }, typeof p.footer === 'function' ? p.footer(close) : p.footer))));
}

export { BottomSheet };
