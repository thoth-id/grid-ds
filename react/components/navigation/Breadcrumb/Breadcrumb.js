// @exports Breadcrumb
function Breadcrumb(p) {
  var t = useT();
  var items = p.items || [];
  return h('nav', { 'aria-label': p.label || t('breadcrumb.label'), className: cx('gds-crumbs', p.className) },
    h('ol', null, items.map(function (it, i) {
      var last = i === items.length - 1;
      return h('li', { key: i },
        last ? h('span', { 'aria-current': 'page' }, it.label) : h('a', { href: it.href, onClick: it.onClick, className: 'gds-crumb-link' }, it.label),
        !last && h('span', { className: 'gds-crumb-sep', 'aria-hidden': true }, '/'));
    })));
}
