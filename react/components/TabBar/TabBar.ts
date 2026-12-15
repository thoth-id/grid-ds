import type { IconName } from '../../../core/lib/icons';
import { cx } from '../../../core/lib/utils';
import { useControlled } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { h } from '../../shared/react';
import type { KeyboardEvent, MouseEvent, ReactElement } from 'react';

export interface TabBarItem {
  value: string;
  label: string;
  icon: IconName;
  badge?: number;
  /** Accessible text of the badge, such as "3 unread messages". Read after the label. Without it, the count is read as is. */
  badgeLabel?: string;
  href?: string;
  disabled?: boolean;
  onClick?: (e: MouseEvent) => void;
}
export interface TabBarProps {
  items: TabBarItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  label?: string;
  fixed?: boolean;
  className?: string;
}

function mobileCount(n: number): string { return n > 99 ? '99+' : String(n); }

function TabBar(p: TabBarProps): ReactElement {
  const t = useT();
  const items = p.items || [];
  const [value, setValue] = useControlled(p.value, p.defaultValue != null ? p.defaultValue : items[0] && items[0].value);
  function pick(v: string) { setValue(v); if (p.onChange) p.onChange(v); }
  function onKey(e: KeyboardEvent<HTMLElement>) {
    const els = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('.gds-mob-tab:not(:disabled)'));
    const i = els.findIndex(function (el) { return el === document.activeElement; });
    let n: HTMLElement | null = null;
    if (e.key === 'ArrowRight') n = els[(i + 1) % els.length];
    else if (e.key === 'ArrowLeft') n = els[(i - 1 + els.length) % els.length];
    else if (e.key === 'Home') n = els[0];
    else if (e.key === 'End') n = els[els.length - 1];
    if (!n) return;
    e.preventDefault();
    n.focus();
  }
  return h('nav', {
    'aria-label': p.label || t('mobile.tabbar.label', 'Main navigation'),
    className: cx('gds-mob-tabbar', p.fixed === false && 'is-static', p.className), onKeyDown: onKey
  },
    h('ul', { className: 'gds-mob-tabs' }, items.slice(0, 5).map(function (it) {
      const on = it.value === value;
      const count = it.badge && it.badge > 0 ? it.badge : 0;
      const props = {
        className: cx('gds-mob-tab', on && 'is-on'), disabled: it.disabled,
        'aria-current': on ? 'page' as const : undefined, tabIndex: on || (value == null && it === items[0]) ? 0 : -1,
        'aria-label': count ? it.label + ', ' + (it.badgeLabel || count) : undefined,
        onClick: function (e: MouseEvent<HTMLElement>) { pick(it.value); if (it.onClick) it.onClick(e); }
      };
      const inner = [
        h('span', { key: 'i', className: 'gds-mob-tab-icon' }, h(Icon, { name: it.icon, size: 24 }), count > 0 && h('span', { className: 'gds-mob-tab-badge', 'aria-hidden': true }, mobileCount(count))),
        h('span', { key: 'l', className: 'gds-mob-tab-label' }, it.label)
      ];
      return h('li', { key: it.value, className: 'gds-mob-tabs-item' },
        it.href ? h('a', { href: it.href, ...props }, inner) : h('button', { type: 'button', ...props }, inner));
    })));
}

export { TabBar };
