// @exports RadioGroup
function RadioGroup(p) {
  var auto = useId(), name = p.name || auto;
  var vs = useControlled(p.value, p.defaultValue), value = vs[0], setValue = vs[1];
  return h('fieldset', { className: cx('gds-radios', p.orientation === 'horizontal' && 'is-row', p.className), disabled: p.disabled },
    p.label && h('legend', { className: 'gds-label' }, p.label),
    (p.options || []).map(function (o) {
      return h('label', { key: o.value, className: cx('gds-check', (o.disabled || p.disabled) && 'is-disabled') },
        h('input', {
          type: 'radio', name: name, value: o.value, checked: value === o.value, disabled: o.disabled,
          className: 'gds-check-input',
          onChange: function () { setValue(o.value); if (p.onChange) p.onChange(o.value); }
        }),
        h('span', { className: 'gds-radio-dot', 'aria-hidden': true }),
        h('span', { className: 'gds-check-label' }, o.label));
    }));
}
