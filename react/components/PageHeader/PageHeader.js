// @exports PageHeader
function PageHeader(p) {
  return h('header', { className: cx('gds-pageheader', p.className) },
    p.breadcrumb && h(Breadcrumb, { items: p.breadcrumb, className: 'gds-pageheader-crumbs' }),
    h('div', { className: 'gds-pageheader-row' },
      h('div', { className: 'gds-pageheader-text' },
        h('h1', { className: 'gds-h1' }, p.title),
        p.description && h('p', { className: 'gds-text gds-muted' }, p.description)),
      p.actions && h('div', { className: 'gds-pageheader-actions' }, p.actions)),
    p.tabs && h(Tabs, Object.assign({}, p.tabs, { className: 'gds-pageheader-tabs' })));
}
