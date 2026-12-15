import { cx } from '../../../core/lib/utils';
import { useT } from '../../shared/i18n';
import { h } from '../../shared/react';
import type { ReactElement, ReactNode } from 'react';

export interface BreadcrumbProps { items: { label: ReactNode; href?: string; onClick?: () => void }[]; label?: string; className?: string }

function Breadcrumb(p: BreadcrumbProps): ReactElement {
  const t = useT();
  const items = p.items || [];
  return h('nav', { 'aria-label': p.label || t('breadcrumb.label'), className: cx('gds-crumbs', p.className) },
    h('ol', null, items.map(function (it, i) {
      const last = i === items.length - 1;
      return h('li', { key: i },
        last ? h('span', { 'aria-current': 'page' }, it.label) : h('a', { href: it.href, onClick: it.onClick, className: 'gds-crumb-link' }, it.label),
        !last && h('span', { className: 'gds-crumb-sep', 'aria-hidden': true }, '/'));
    })));
}

export { Breadcrumb };
