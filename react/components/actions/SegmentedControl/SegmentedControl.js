// @exports SegmentedControl
function SegmentedControl(p) {
  var items = p.items || [];
  var vs = useControlled(p.value, p.defaultValue || (items[0] && items[0].value)), value = vs[0], setValue = vs[1];
  function pick(v) { setValue(v); if (p.onChange) p.onChange(v); }
  return h('div', { role: 'radiogroup', 'aria-label': p.label, className: cx('gds-seg', p.className), onKeyDown: useRoving(items, value, pick) },
    items.map(function (t) {
      var on = t.value === value;
      return h('button', {
        key: t.value, type: 'button', role: 'radio', 'aria-checked': on, tabIndex: on ? 0 : -1,
        'data-v': t.value, disabled: t.disabled, className: 'gds-seg-item',
        onClick: function () { pick(t.value); }
      }, t.label);
    }));
}
