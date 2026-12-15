import { cx } from '../../../core/lib/utils';
import { useDismiss } from '../../shared/hooks';
import { Menu } from '../../shared/menu';
import type { MenuItem } from '../../shared/menu';
import { h, useRef, useState } from '../../shared/react';
import type { FocusEvent, KeyboardEvent, PointerEvent, ReactElement } from 'react';

export interface MenubarMenu { label: string; items: MenuItem[] }
export interface MenubarProps {
  menus: MenubarMenu[];
  label?: string;
  /** Index of the menu that starts open. */
  defaultOpen?: number;
  className?: string;
}

function Menubar(p: MenubarProps): ReactElement {
  const menus = p.menus || [];
  const [open, setOpen] = useState(p.defaultOpen != null ? p.defaultOpen : -1);
  const [cur, setCur] = useState(0);
  const root = useRef<HTMLDivElement>(null), btns = useRef<(HTMLButtonElement | null)[]>([]), viaKey = useRef(false);
  useDismiss(root, open >= 0, function () { setOpen(-1); });

  function show(i: number, kb: boolean) { viaKey.current = !!kb; setCur(i); setOpen(i); }
  function onBlur(e: FocusEvent<HTMLDivElement>) {
    if (open >= 0 && e.relatedTarget instanceof Node && root.current && !root.current.contains(e.relatedTarget)) setOpen(-1);
  }
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const k = e.key;
    if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].indexOf(k) < 0) return;
    const inMenu = e.target instanceof Element && !!e.target.closest('[role="menu"]');
    if (inMenu && (k === 'Home' || k === 'End')) return;
    const i = inMenu ? open : btns.current.indexOf(e.target as HTMLButtonElement), n = menus.length;
    if (i < 0) return;
    const to = k === 'ArrowRight' ? (i + 1) % n : k === 'ArrowLeft' ? (i - 1 + n) % n : k === 'Home' ? 0 : n - 1;
    e.preventDefault();
    if (open >= 0) show(to, true);
    else { setCur(to); const b = btns.current[to]; if (b) b.focus(); }
  }

  return h('div', { role: 'menubar', 'aria-label': p.label, className: cx('gds-menubar', p.className), ref: root, onKeyDown: onKeyDown, onBlur: onBlur },
    menus.map(function (m, i) {
      return h('div', { key: i, className: 'gds-pop-wrap gds-menubar-menu' },
        h('button', {
          type: 'button', role: 'menuitem', 'aria-haspopup': 'menu', 'aria-expanded': open === i,
          tabIndex: cur === i ? 0 : -1, className: 'gds-menubar-trigger',
          ref: function (el: HTMLButtonElement | null) { btns.current[i] = el; },
          onFocus: function () { setCur(i); },
          onClick: function () { if (open === i) setOpen(-1); else show(i, false); },
          onPointerEnter: function (e: PointerEvent<HTMLButtonElement>) { if (open >= 0 && open !== i && e.pointerType === 'mouse') show(i, false); },
          onKeyDown: function (e: KeyboardEvent<HTMLButtonElement>) {
            if (['ArrowDown', 'ArrowUp', 'Enter', ' '].indexOf(e.key) < 0) return;
            e.preventDefault();
            if (open !== i) { show(i, true); return; }
            const parent = e.currentTarget.parentElement;
            const list = parent ? parent.querySelectorAll<HTMLElement>('[role="menu"] [role="menuitem"]:not([aria-disabled="true"])') : [];
            const t = list[e.key === 'ArrowUp' ? list.length - 1 : 0];
            if (t) t.focus();
          }
        }, m.label),
        open === i && h(Menu, {
          items: m.items, label: m.label, autoFocus: viaKey.current, className: 'gds-menubar-pop',
          onClose: function (refocus) { setOpen(-1); const b = btns.current[i]; if (refocus && b) b.focus(); }
        }));
    }));
}

export { Menubar };
