import type { IconName } from '../../core/lib/icons';
import { cx } from '../../core/lib/utils';
import { Icon } from './icon';
import { h, useEffect, useRef } from './react';
import type { CSSProperties, KeyboardEvent, ReactElement } from 'react';

export type MenuItem =
  | { label: string; onSelect?: () => void; icon?: IconName; shortcut?: string; danger?: boolean; disabled?: boolean; type?: undefined }
  | { type: 'separator' }
  | { type: 'label'; label: string };

export interface MenuProps {
  items: MenuItem[];
  /** Receives true when the focus should go back to the trigger */
  onClose: (restoreFocus: boolean) => void;
  autoFocus?: boolean;
  label?: string;
  className?: string;
  style?: CSSProperties;
}

const MENU_ITEM = '[role="menuitem"]:not([aria-disabled="true"])';

function Menu(p: MenuProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(function () {
    if (!p.autoFocus || !ref.current) return;
    const f = ref.current.querySelector<HTMLElement>(MENU_ITEM);
    if (f) f.focus();
  }, []);
  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    if (!ref.current) return;
    const list = Array.from(ref.current.querySelectorAll<HTMLElement>(MENU_ITEM));
    const i = list.findIndex(function (el) { return el === document.activeElement; });
    let n: HTMLElement | undefined;
    if (e.key === 'ArrowDown') n = list[(i + 1) % list.length];
    else if (e.key === 'ArrowUp') n = list[(i - 1 + list.length) % list.length];
    else if (e.key === 'Home') n = list[0];
    else if (e.key === 'End') n = list[list.length - 1];
    else if (e.key === 'Escape') { e.preventDefault(); p.onClose(true); return; }
    else if (e.key === 'Tab') { p.onClose(false); return; }
    if (n) { e.preventDefault(); n.focus(); }
  }
  return h('div', { className: cx('gds-pop gds-menu', p.className), role: 'menu', ref: ref, style: p.style, 'aria-label': p.label, onKeyDown: onKey },
    p.items.map(function (it, i) {
      if (it.type === 'separator') return h('div', { key: i, role: 'separator', className: 'gds-menu-sep' });
      if (it.type === 'label') return h('div', { key: i, className: 'gds-menu-label' }, it.label);
      return h('button', {
        key: i, type: 'button', role: 'menuitem', tabIndex: -1,
        'aria-disabled': it.disabled || undefined,
        className: cx('gds-menu-item', it.danger && 'is-danger'),
        onClick: function () { if (it.disabled) return; if (it.onSelect) it.onSelect(); p.onClose(true); }
      },
        it.icon && h(Icon, { name: it.icon }),
        h('span', { className: 'gds-menu-text' }, it.label),
        it.shortcut && h('kbd', { className: 'gds-menu-kbd' }, it.shortcut));
    }));
}

export { Menu };
