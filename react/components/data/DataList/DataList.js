// @exports DataList
function DataList(p) {
  return h('dl', { className: cx('gds-datalist', p.className) }, (p.items || []).map(function (it, i) {
    return h('div', { key: i, className: 'gds-datalist-row' }, h('dt', null, it.label), h('dd', null, it.value));
  }));
}
