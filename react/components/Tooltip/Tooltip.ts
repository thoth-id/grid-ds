import { cx } from '../../../core/lib/utils';
import { useIsoLayoutEffect } from '../../shared/hooks';
import { React, ReactDOM, h, useEffect, useId, useRef, useState } from '../../shared/react';
import type { KeyboardEvent, ReactElement, ReactNode } from 'react';

export interface TooltipProps { content: ReactNode; side?: 'top' | 'bottom'; delay?: number; defaultOpen?: boolean; children: ReactElement }

interface TooltipPos { left: number; top: number; theme: string | null; density: string | null }

function tipInPortal(node: ReactElement): ReactElement {
  return ReactDOM.createPortal(node, document.body);
}

function Tooltip(p: TooltipProps): ReactElement {
  const [open, setOpen] = useState(!!p.defaultOpen);
  const [pos, setPos] = useState<TooltipPos | null>(null);
  const wrap = useRef<HTMLSpanElement>(null), timer = useRef(0), auto = useId();
  const bottom = p.side === 'bottom';
  useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
  useIsoLayoutEffect(function () {
    if (!open) return;
    function place() {
      if (!wrap.current) return;
      const r = wrap.current.getBoundingClientRect();
      const th = wrap.current.closest('[data-gds-theme]'), dn = wrap.current.closest('[data-gds-density]');
      setPos({ left: r.left + r.width / 2, top: bottom ? r.bottom + 6 : r.top - 6, theme: th && th.getAttribute('data-gds-theme'), density: dn && dn.getAttribute('data-gds-density') });
    }
    place();
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return function () { window.removeEventListener('scroll', place, true); window.removeEventListener('resize', place); };
  }, [open, bottom]);
  function show() { clearTimeout(timer.current); timer.current = setTimeout(function () { setOpen(true); }, p.delay == null ? 400 : p.delay); }
  function hide() { clearTimeout(timer.current); setOpen(false); }
  return h('span', { ref: wrap, className: 'gds-tip-wrap', onMouseEnter: show, onMouseLeave: hide, onFocus: show, onBlur: hide, onKeyDown: function (e: KeyboardEvent<HTMLSpanElement>) { if (e.key === 'Escape') hide(); } },
    React.cloneElement(p.children as ReactElement<{ 'aria-describedby'?: string }>, { 'aria-describedby': open ? auto : undefined }),
    open && tipInPortal(h('span', { id: auto, role: 'tooltip', className: cx('gds-tip', bottom && 'is-bottom'), 'data-gds-theme': pos ? pos.theme || undefined : undefined, 'data-gds-density': pos ? pos.density || undefined : undefined, style: pos ? { left: pos.left, top: pos.top } : { visibility: 'hidden' } }, p.content)));
}

export { Tooltip };
