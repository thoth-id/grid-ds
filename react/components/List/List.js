// @exports List
function List(p) {
  return h('ul', { className: cx('gds-listview', p.className), 'aria-label': p.label }, (p.items || []).map(function (it, i) {
    var inner = [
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
