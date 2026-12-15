import type { IconName } from '../../../core/lib/icons';
import { cx } from '../../../core/lib/utils';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { h } from '../../shared/react';
import type { ReactElement, ReactNode } from 'react';

export interface SidebarItem { label: ReactNode; icon?: IconName; href?: string; onClick?: () => void; active?: boolean; badge?: ReactNode; shortcut?: string }
export interface SidebarProps { sections: { label?: string; items: SidebarItem[] }[]; header?: ReactNode; footer?: ReactNode; label?: string; className?: string }

function Sidebar(p: SidebarProps): ReactElement {
  const t = useT();
  return h('nav', { 'aria-label': p.label || t('sidebar.label'), className: cx('gds-sidebar', p.className) },
    p.header && h('div', { className: 'gds-sidebar-head' }, p.header),
    h('div', { className: 'gds-sidebar-body gds-scroll' }, (p.sections || []).map(function (s, si) {
      return h('div', { key: si, className: 'gds-sidebar-section' },
        s.label && h('div', { className: 'gds-menu-label' }, s.label),
        h('ul', null, s.items.map(function (it, i) {
          return h('li', { key: i },
            h(it.href ? 'a' : 'button', {
              type: it.href ? undefined : 'button', href: it.href, onClick: it.onClick,
              'aria-current': it.active ? 'page' : undefined, className: 'gds-side-item'
            },
              it.icon && h(Icon, { name: it.icon }),
              h('span', { className: 'gds-menu-text' }, it.label),
              it.badge != null && h('span', { className: 'gds-side-badge' }, it.badge),
              it.shortcut && h('kbd', { className: 'gds-kbd gds-side-kbd' }, it.shortcut)));
        })));
    })),
    p.footer && h('div', { className: 'gds-sidebar-foot' }, p.footer));
}

export { Sidebar };
