// @exports Accordion
function Accordion(p) {
  var multi = p.type === 'multiple', auto = useId();
  var vs = useControlled(p.value, p.defaultValue != null ? p.defaultValue : (multi ? [] : null)), value = vs[0], setValue = vs[1];
  function isOpen(v) { return multi ? (value || []).indexOf(v) >= 0 : value === v; }
  function toggle(v) {
    var nv = multi ? (isOpen(v) ? value.filter(function (x) { return x !== v; }) : (value || []).concat(v)) : (isOpen(v) ? null : v);
    setValue(nv);
    if (p.onChange) p.onChange(nv);
  }
  return h('div', { className: cx('gds-accordion', p.className) }, (p.items || []).map(function (it) {
    var open = isOpen(it.value), id = auto + it.value;
    return h('div', { key: it.value, className: cx('gds-acc-item', open && 'is-open') },
      h('h3', { className: 'gds-acc-h' },
        h('button', { type: 'button', id: id + 'b', className: 'gds-acc-trigger', 'aria-expanded': open, 'aria-controls': id + 'p', disabled: it.disabled, onClick: function () { toggle(it.value); } },
          h('span', null, it.title), h(Icon, { name: 'caret', className: 'gds-acc-icon' }))),
      h('div', { id: id + 'p', role: 'region', 'aria-labelledby': id + 'b', className: 'gds-acc-panel', inert: open ? undefined : '' },
        h('div', { className: 'gds-acc-inner' }, h('div', { className: 'gds-acc-content' }, it.content))));
  }));
}
