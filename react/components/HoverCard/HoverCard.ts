import { cx } from '../../../core/lib/utils';
import { useControlled } from '../../shared/hooks';
import { React, h, useEffect, useId, useRef } from '../../shared/react';
import type { FocusEvent, KeyboardEvent, PointerEvent, ReactElement, ReactNode } from 'react';

export interface HoverCardProps {
  trigger: ReactElement;
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  openDelay?: number;
  closeDelay?: number;
  align?: 'start' | 'end';
  width?: number | string;
  className?: string;
}

function HoverCard(p: HoverCardProps): ReactElement {
  const [open, setOpen] = useControlled(p.open, !!p.defaultOpen);
  const wrap = useRef<HTMLSpanElement>(null), timer = useRef(0), auto = useId();
  useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
  function set(v: boolean) { setOpen(v); if (p.onOpenChange) p.onOpenChange(v); }
  function later(v: boolean, ms: number) {
    clearTimeout(timer.current);
    timer.current = setTimeout(function () { set(v); }, ms);
  }
  const openDelay = p.openDelay == null ? 700 : p.openDelay, closeDelay = p.closeDelay == null ? 300 : p.closeDelay;
  function mouse(e: PointerEvent<HTMLSpanElement>, v: boolean) { if (e.pointerType !== 'touch') later(v, v ? openDelay : closeDelay); }
  return h('span', {
    ref: wrap, className: 'gds-pop-wrap gds-inline',
    onPointerEnter: function (e: PointerEvent<HTMLSpanElement>) { mouse(e, true); },
    onPointerLeave: function (e: PointerEvent<HTMLSpanElement>) { mouse(e, false); },
    onFocus: function () { later(true, openDelay); },
    onBlur: function (e: FocusEvent<HTMLSpanElement>) { if (wrap.current && !wrap.current.contains(e.relatedTarget instanceof Node ? e.relatedTarget : null)) later(false, closeDelay); },
    onKeyDown: function (e: KeyboardEvent<HTMLSpanElement>) { if (e.key === 'Escape' && open) { e.stopPropagation(); clearTimeout(timer.current); set(false); } }
  },
    React.cloneElement(p.trigger as ReactElement<{ 'aria-describedby'?: string }>, { 'aria-describedby': open ? auto : undefined }),
    open && h('div', {
      id: auto, className: cx('gds-pop gds-hovercard', p.align === 'end' && 'is-end', p.className),
      style: p.width ? { width: p.width } : undefined
    }, p.children));
}

export { HoverCard };
