import { cx } from '../../../core/lib/utils';
import { h } from '../../shared/react';
import type { ReactElement, ReactNode } from 'react';

export interface DataListProps { items: { label: ReactNode; value: ReactNode }[]; className?: string }

function DataList(p: DataListProps): ReactElement {
  return h('dl', { className: cx('gds-datalist', p.className) }, (p.items || []).map(function (it, i) {
    return h('div', { key: i, className: 'gds-datalist-row' }, h('dt', null, it.label), h('dd', null, it.value));
  }));
}

export { DataList };
