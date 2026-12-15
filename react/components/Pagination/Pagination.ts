import { pageList } from '../../../core/lib/lists';
import { cx } from '../../../core/lib/utils';
import { useControlled } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { h } from '../../shared/react';
import type { ReactElement } from 'react';

export interface PaginationProps { pageCount: number; page?: number; defaultPage?: number; onChange?: (page: number) => void; label?: string; previousLabel?: string; nextLabel?: string; className?: string }

function Pagination(p: PaginationProps): ReactElement {
  const t = useT();
  const [page, setPage] = useControlled(p.page, p.defaultPage || 1);
  const count = p.pageCount || 1;
  function go(n: number) { if (n < 1 || n > count || n === page) return; setPage(n); if (p.onChange) p.onChange(n); }
  return h('nav', { 'aria-label': p.label || t('pagination.label'), className: cx('gds-pagination', p.className) },
    h('div', { className: 'gds-group' },
      h('button', { type: 'button', className: 'gds-btn gds-btn--md gds-btn--icon', 'aria-label': p.previousLabel || t('pagination.previous'), disabled: page <= 1, onClick: function () { go(page - 1); } }, h(Icon, { name: 'left' })),
      pageList(page, count).map(function (n) {
        if (typeof n === 'string') return h('span', { key: n, className: 'gds-btn gds-btn--md gds-page gds-page-gap', 'aria-hidden': true }, '…');
        return h('button', {
          key: n, type: 'button', 'aria-current': n === page ? 'page' : undefined,
          className: cx('gds-btn gds-btn--md gds-page gds-tnum', n === page && 'gds-btn--primary'),
          onClick: function () { go(n); }
        }, n);
      }),
      h('button', { type: 'button', className: 'gds-btn gds-btn--md gds-btn--icon', 'aria-label': p.nextLabel || t('pagination.next'), disabled: page >= count, onClick: function () { go(page + 1); } }, h(Icon, { name: 'right' }))));
}

export { Pagination };
