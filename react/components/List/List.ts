import { cx } from '../../../core/lib/utils';
import type { RowId } from '../Table/Table';
import { h } from '../../shared/react';
import type { ReactElement, ReactNode } from 'react';

export interface ListItem { title: ReactNode; description?: ReactNode; leading?: ReactNode; trailing?: ReactNode; onClick?: () => void; href?: string; id?: RowId }
export interface ListProps { items: ListItem[]; label?: string; className?: string }

function List(p: ListProps): ReactElement {
  return h('ul', { className: cx('gds-listview', p.className), 'aria-label': p.label }, (p.items || []).map(function (it, i) {
    const inner = [
      it.leading && h('span', { key: 'l', className: 'gds-li-lead' }, it.leading),
      h('span', { key: 't', className: 'gds-li-text' },
        h('span', { className: 'gds-li-title' }, it.title),
        it.description && h('span', { className: 'gds-li-desc' }, it.description)),
      it.trailing && h('span', { key: 'r', className: 'gds-li-trail' }, it.trailing)
    ];
    return h('li', { key: it.id != null ? it.id : i },
      it.onClick || it.href
        ? h(it.href ? 'a' : 'button', { type: it.href ? undefined : 'button', href: it.href, onClick: it.onClick, className: 'gds-li gds-li--action' }, inner)
        : h('div', { className: 'gds-li' }, inner));
  }));
}

export { List };
