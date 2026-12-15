import { overlayChain, overlayInert, overlayTrap } from '../../../core/lib/focus';
import { cx } from '../../../core/lib/utils';
import { useControlled } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { React, h, useEffect, useId, useRef } from '../../shared/react';
import type { KeyboardEvent, MouseEvent, PointerEvent, ReactElement, ReactNode } from 'react';

export interface DialogProps {
  title: ReactNode;
  description?: ReactNode;
  footer?: ReactNode | ((close: () => void) => ReactNode);
  trigger?: ReactElement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  alert?: boolean;
  width?: number | string;
  children?: ReactNode;
}

export type DialogSide = 'right' | 'left' | 'bottom';

interface TriggerProps { onClick?: (e: MouseEvent) => void; 'aria-haspopup'?: 'dialog' }

function Dialog(p: DialogProps & { side?: DialogSide }): ReactElement {
  const t = useT();
  const [open, setOpenRaw] = useControlled(p.open, !!p.defaultOpen);
  const panel = useRef<HTMLDivElement>(null), back = useRef<HTMLElement | SVGElement | null>(null), auto = useId();
  function setOpen(v: boolean) { setOpenRaw(v); if (p.onOpenChange) p.onOpenChange(v); }

  useEffect(function () {
    const pn = panel.current;
    if (!open || !pn) return;
    const active = document.activeElement;
    back.current = active instanceof HTMLElement || active instanceof SVGElement ? active : null;
    const f = pn.querySelector<HTMLElement>('[data-autofocus], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), .gds-dialog-foot button');
    const release = overlayInert(pn.parentNode);
    (f || pn).focus({ preventScroll: true });
    return function () { release(); if (back.current && back.current.focus) back.current.focus(); };
  }, [open]);

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); return; }
    if (e.key !== 'Tab' || !panel.current) return;
    overlayTrap(e, panel.current);
  }
  function close() { setOpen(false); }

  const trigger = p.trigger as ReactElement<TriggerProps> | undefined;
  return h(React.Fragment, null,
    trigger && React.cloneElement(trigger, { onClick: overlayChain(trigger, function () { setOpen(true); }), 'aria-haspopup': 'dialog' }),
    open && h('div', { className: cx('gds-overlay', p.side && 'gds-overlay--' + p.side), onPointerDown: function (e: PointerEvent<HTMLDivElement>) { if (e.target === e.currentTarget && !p.alert) close(); } },
      h('div', {
        ref: panel, role: p.alert ? 'alertdialog' : 'dialog', 'aria-modal': true,
        'aria-labelledby': auto + 't', 'aria-describedby': p.description ? auto + 'd' : undefined,
        tabIndex: -1, className: cx('gds-dialog', p.side && 'gds-sheet gds-sheet--' + p.side), style: p.width ? { width: p.width } : undefined, onKeyDown: onKey
      },
        h('header', { className: 'gds-dialog-head' },
          h('h2', { id: auto + 't', className: 'gds-dialog-title' }, p.title),
          !p.alert && h('button', { type: 'button', className: 'gds-btn gds-btn--ghost gds-btn--icon gds-dialog-x', 'aria-label': t('dialog.close'), onClick: close }, h(Icon, { name: 'close' }))),
        (p.description || p.children) && h('div', { className: 'gds-dialog-body' },
          p.description && h('p', { id: auto + 'd', className: 'gds-dialog-desc' }, p.description),
          p.children),
        p.footer && h('footer', { className: 'gds-dialog-foot' }, typeof p.footer === 'function' ? p.footer(close) : p.footer))));
}

export { Dialog };
