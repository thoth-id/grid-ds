// @exports ToggleGroup
function ToggleGroup(p) {
  var multi = p.type !== 'single';
  var vs = useControlled(p.value, p.defaultValue != null ? p.defaultValue : (multi ? [] : null)), value = vs[0], setValue = vs[1];
  function isOn(v) { return multi ? (value || []).indexOf(v) >= 0 : value === v; }
  function toggle(v) {
    var nv = multi ? (isOn(v) ? value.filter(function (x) { return x !== v; }) : (value || []).concat(v)) : (isOn(v) ? null : v);
    setValue(nv);
    if (p.onChange) p.onChange(nv);
  }
  return h('div', { role: 'group', 'aria-label': p.label, className: cx('gds-group', p.className) }, (p.items || []).map(function (it) {
    return h('button', {
      key: it.value, type: 'button', 'aria-pressed': isOn(it.value), disabled: it.disabled,
      'aria-label': it.label ? undefined : it['aria-label'],
      className: cx('gds-btn gds-toggle', 'gds-btn--' + (p.size || 'md'), !it.label && 'gds-btn--icon'),
      onClick: function () { toggle(it.value); }
    }, it.icon && h(Icon, { name: it.icon }), it.label);
  }));
}
