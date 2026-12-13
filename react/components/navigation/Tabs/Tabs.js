// @exports Tabs
function Tabs(p) {
  var items = p.items || [];
  var vs = useControlled(p.value, p.defaultValue || (items[0] && items[0].value)), value = vs[0], setValue = vs[1];
  var auto = useId();
  function pick(v) { setValue(v); if (p.onChange) p.onChange(v); }
  var current = items.find(function (t) { return t.value === value; });
  return h('div', { className: cx('gds-tabs', p.className) },
    h('div', { role: 'tablist', 'aria-label': p.label, className: 'gds-tablist', onKeyDown: useRoving(items, value, pick) },
      items.map(function (t) {
        var on = t.value === value;
        return h('button', {
          key: t.value, type: 'button', role: 'tab', id: auto + 't' + t.value, 'data-v': t.value,
          'aria-selected': on, 'aria-controls': on && current && current.content !== undefined ? auto + 'p' : undefined, tabIndex: on ? 0 : -1, disabled: t.disabled,
          className: 'gds-tab', onClick: function () { pick(t.value); }
        }, t.label, t.count != null && h('span', { className: 'gds-tab-count' }, t.count));
      })),
    current && current.content !== undefined && h('div', { role: 'tabpanel', id: auto + 'p', 'aria-labelledby': auto + 't' + value, tabIndex: 0, className: 'gds-tabpanel' }, current.content));
}
