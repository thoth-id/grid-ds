import type { IconName } from '../../../core/lib/icons';
import { cx } from '../../../core/lib/utils';
import { useDismiss } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { h, useEffect, useId, useRef, useState } from '../../shared/react';
import type { CSSProperties, FocusEvent, KeyboardEvent, MouseEvent, MouseEventHandler, PointerEvent, ReactElement } from 'react';

export interface NavigationLink {
  label: string;
  description?: string;
  href?: string;
  icon?: IconName;
  active?: boolean;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}
export interface NavigationItem {
  label: string;
  /** Items with links open a panel; items without are plain links. */
  links?: NavigationLink[];
  href?: string;
  active?: boolean;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  /** Panel columns, 1 or 2 (default 2 for more than 3 links). */
  columns?: 1 | 2;
  align?: 'start' | 'end';
}
export interface NavigationMenuProps {
  items: NavigationItem[];
  label?: string;
  /** Index of the item whose panel starts open. */
  defaultOpen?: number;
  className?: string;
}

function NavigationMenu(p: NavigationMenuProps): ReactElement {
  const t = useT();
  const items = p.items || [];
  const auto = useId();
  const [open, setOpen] = useState(p.defaultOpen != null ? p.defaultOpen : -1);
  const root = useRef<HTMLElement>(null), timer = useRef(0), pinned = useRef(false), wantFocus = useRef(false);

  function stop() { clearTimeout(timer.current); }
  function close() { stop(); pinned.current = false; setOpen(-1); }
  function later(v: number, ms: number) {
    stop();
    timer.current = setTimeout(function () { if (v < 0) pinned.current = false; wantFocus.current = false; setOpen(v); }, ms);
  }
  useDismiss(root, open >= 0, close);
  useEffect(function () { return stop; }, []);
  function focusPanel() {
    const a = root.current && root.current.querySelector<HTMLElement>('.gds-navmenu-panel a');
    if (a) a.focus();
  }
  useEffect(function () {
    if (!wantFocus.current) return;
    wantFocus.current = false;
    focusPanel();
  }, [open]);

  function tops() { return root.current ? Array.from(root.current.querySelectorAll<HTMLElement>('[data-top]')) : []; }
  function onKeyDown(e: KeyboardEvent<HTMLElement>) {
    const k = e.key, t = e.target as HTMLElement;
    if (k === 'Escape' && open >= 0) {
      e.preventDefault();
      const back = root.current && root.current.querySelector<HTMLElement>('[data-top="' + open + '"]');
      close();
      if (back) back.focus();
      return;
    }
    const panel = t.closest('.gds-navmenu-panel');
    if (panel) {
      const links = Array.from(panel.querySelectorAll<HTMLElement>('a')), i = links.indexOf(t);
      let to: HTMLElement | null = null;
      if (k === 'ArrowDown' || k === 'ArrowRight') to = links[(i + 1) % links.length];
      else if (k === 'ArrowUp' || k === 'ArrowLeft') to = links[(i - 1 + links.length) % links.length];
      else if (k === 'Home') to = links[0];
      else if (k === 'End') to = links[links.length - 1];
      if (to) { e.preventDefault(); to.focus(); }
      return;
    }
    const all = tops(), at = all.indexOf(t), n = all.length;
    if (at < 0) return;
    const next = k === 'ArrowRight' ? (at + 1) % n : k === 'ArrowLeft' ? (at - 1 + n) % n : k === 'Home' ? 0 : k === 'End' ? n - 1 : -1;
    if (next >= 0) {
      e.preventDefault();
      all[next].focus();
      if (open >= 0) { const ni = Number(all[next].getAttribute('data-top')); if (items[ni].links) setOpen(ni); else close(); }
    } else if (k === 'ArrowDown' && items[Number(t.getAttribute('data-top'))].links) {
      e.preventDefault();
      pinned.current = true;
      const ti = Number(t.getAttribute('data-top'));
      if (open === ti) focusPanel();
      else { wantFocus.current = true; setOpen(ti); }
    }
  }
  function onBlur(e: FocusEvent<HTMLElement>) {
    if (open >= 0 && e.relatedTarget instanceof Node && root.current && !root.current.contains(e.relatedTarget)) close();
  }

  return h('nav', { 'aria-label': p.label || t('navigationMenu.label'), className: cx('gds-navmenu', p.className), ref: root, onKeyDown: onKeyDown, onBlur: onBlur },
    h('ul', { className: 'gds-navmenu-list' }, items.map(function (it, i) {
      const links = it.links, on = open === i, pid = auto + 'p' + i;
      const cols = links && (it.columns || (links.length > 3 ? 2 : 1));
      const panelStyle: CSSProperties & { '--cols': number | undefined } = { '--cols': cols };
      return h('li', {
        key: i, className: 'gds-navmenu-item',
        onPointerEnter: function (e: PointerEvent<HTMLLIElement>) {
          if (e.pointerType !== 'mouse') return;
          if (links) { if (open >= 0 && !on) { stop(); wantFocus.current = false; setOpen(i); } else if (!on) later(i, 100); else stop(); }
          else if (open >= 0 && !pinned.current) later(-1, 150);
        },
        onPointerLeave: function (e: PointerEvent<HTMLLIElement>) { if (e.pointerType === 'mouse' && links && !pinned.current) later(-1, 150); }
      },
        links
          ? h('button', {
            type: 'button', 'data-top': i, className: 'gds-navmenu-top', 'aria-expanded': on, 'aria-controls': on ? pid : undefined,
            onClick: function (e: MouseEvent<HTMLButtonElement>) {
              stop();
              if (on && pinned.current) { close(); return; }
              pinned.current = true;
              if (e.detail === 0 && on) { focusPanel(); return; }
              wantFocus.current = e.detail === 0;
              setOpen(i);
            }
          }, it.label, h(Icon, { name: 'caret' }))
          : h('a', { href: it.href, 'data-top': i, className: 'gds-navmenu-top', 'aria-current': it.active ? 'page' : undefined, onClick: it.onClick }, it.label),
        on && links && h('div', { id: pid, className: cx('gds-pop gds-navmenu-panel', it.align === 'end' && 'is-end'), 'data-cols': cols, style: panelStyle },
          h('ul', { className: 'gds-navmenu-links' }, links.map(function (l, j) {
            return h('li', { key: j },
              h('a', { href: l.href, className: 'gds-navmenu-link', 'aria-current': l.active ? 'page' : undefined, onClick: l.onClick },
                l.icon && h(Icon, { name: l.icon }),
                h('span', { className: 'gds-navmenu-link-text' },
                  h('span', { className: 'gds-navmenu-link-title' }, l.label),
                  l.description && h('span', { className: 'gds-navmenu-link-desc' }, l.description))));
          }))));
    })));
}

export { NavigationMenu };
