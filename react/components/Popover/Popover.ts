import { OVERLAY_FOCUSABLE, overlayChain } from '../../../core/lib/focus';
import { cx } from '../../../core/lib/utils';
import { useDismiss } from '../../shared/hooks';
import { React, h, useEffect, useId, useRef, useState } from '../../shared/react';
import type { FocusEvent, KeyboardEvent, MouseEvent, ReactElement, ReactNode } from 'react';

export interface PopoverProps { trigger: ReactElement; label?: string; align?: 'start' | 'end'; width?: number | string; openOn?: 'click' | 'hover'; defaultOpen?: boolean; children?: ReactNode }

interface TriggerProps {
  onClick?: (e: MouseEvent) => void;
  'aria-describedby'?: string;
  'aria-expanded'?: boolean;
  'aria-controls'?: string;
  'aria-haspopup'?: 'dialog';
}

function Popover(p: PopoverProps): ReactElement {
  const [open, setOpen] = useState(!!p.defaultOpen);
  const wrap = useRef<HTMLDivElement>(null), panel = useRef<HTMLDivElement>(null), timer = useRef(0), fresh = useRef(!!p.defaultOpen), entered = useRef(false), auto = useId();
  const hover = p.openOn === 'hover';
  useDismiss(wrap, open, function () { setOpen(false); });
  useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
  useEffect(function () {
    if (!open) fresh.current = false;
    if (!open || hover || !wrap.current || !panel.current) return;
    const first = wrap.current.firstElementChild;
    const trig = first instanceof HTMLElement || first instanceof SVGElement ? first : null;
    const pn = panel.current;
    if (!fresh.current) (pn.querySelector<HTMLElement>(OVERLAY_FOCUSABLE) || pn).focus({ preventScroll: true });
    return function () {
      const a = document.activeElement;
      if (entered.current && trig && trig.isConnected && (!a || a === document.body || (wrap.current && wrap.current.contains(a)))) trig.focus({ preventScroll: true });
      entered.current = false;
    };
  }, [open]);
  function later(v: boolean, ms: number) { clearTimeout(timer.current); timer.current = setTimeout(function () { setOpen(v); }, ms); }
  const source = p.trigger as ReactElement<TriggerProps>;
  const trigger = React.cloneElement(source, hover
    ? { 'aria-describedby': open ? auto : undefined }
    : { onClick: overlayChain(source, function () { setOpen(!open); }), 'aria-expanded': open, 'aria-controls': auto, 'aria-haspopup': 'dialog' });
  return h('div', {
    className: 'gds-pop-wrap gds-inline', ref: wrap,
    onMouseEnter: hover ? function () { later(true, 300); } : undefined,
    onMouseLeave: hover ? function () { later(false, 150); } : undefined,
    onFocus: hover ? function () { later(true, 0); } : undefined,
    onBlur: hover ? function () { later(false, 0); } : function (e: FocusEvent<HTMLDivElement>) { if (open && e.relatedTarget instanceof Node && wrap.current && !wrap.current.contains(e.relatedTarget)) setOpen(false); },
    onKeyDown: function (e: KeyboardEvent<HTMLDivElement>) { if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false); } }
  },
    trigger,
    open && h('div', {
      id: auto, ref: panel, role: hover ? undefined : 'dialog', 'aria-label': hover ? undefined : p.label, tabIndex: hover ? undefined : -1, onFocus: function () { entered.current = true; },
      className: cx('gds-pop gds-popover', p.align === 'end' && 'is-end'),
      style: p.width ? { width: p.width } : undefined
    }, p.children));
}

export { Popover };
