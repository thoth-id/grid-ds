// @exports Pagination
function pageList(page, count) {
  var out = [], i;
  if (count <= 7) { for (i = 1; i <= count; i++) out.push(i); return out; }
  var s = page <= 3 ? 2 : page >= count - 2 ? count - 4 : page - 1;
  var e = page <= 3 ? 5 : page >= count - 2 ? count - 1 : page + 1;
  out.push(1);
  if (s > 2) out.push('gap-s');
  for (i = s; i <= e; i++) out.push(i);
  if (e < count - 1) out.push('gap-e');
  out.push(count);
  return out;
}

function Pagination(p) {
  var t = useT();
  var vs = useControlled(p.page, p.defaultPage || 1), page = vs[0], setPage = vs[1];
  var count = p.pageCount || 1;
  function go(n) { if (n < 1 || n > count || n === page) return; setPage(n); if (p.onChange) p.onChange(n); }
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
