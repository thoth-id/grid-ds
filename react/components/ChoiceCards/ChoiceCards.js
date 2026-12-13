// @exports ChoiceCards
function ChoiceCards(p) {
  var multi = p.type === 'checkbox', auto = useId(), name = p.name || auto;
  var vs = useControlled(p.value, p.defaultValue != null ? p.defaultValue : (multi ? [] : undefined)), value = vs[0], setValue = vs[1];
  function isOn(v) { return multi ? (value || []).indexOf(v) >= 0 : value === v; }
  function toggle(v) {
    var nv = multi ? (isOn(v) ? value.filter(function (x) { return x !== v; }) : (value || []).concat(v)) : v;
    setValue(nv);
    if (p.onChange) p.onChange(nv);
  }
  return h('fieldset', { className: cx('gds-choices', p.className), style: p.minWidth ? { '--gds-min': p.minWidth + 'px' } : undefined },
    p.label && h('legend', { className: 'gds-label' }, p.label),
    h('div', { className: 'gds-choices-grid' }, (p.options || []).map(function (o) {
      return h('label', { key: o.value, className: cx('gds-choice', o.disabled && 'is-disabled') },
        h('input', {
          type: multi ? 'checkbox' : 'radio', name: name, value: o.value, checked: isOn(o.value), disabled: o.disabled,
          className: 'gds-check-input', onChange: function () { toggle(o.value); }
        }),
        h('span', { className: multi ? 'gds-check-box' : 'gds-radio-dot', 'aria-hidden': true }, multi && h(Icon, { name: 'check', className: 'gds-check-mark', size: 12 })),
        h('span', { className: 'gds-choice-text' },
          h('span', { className: 'gds-choice-title' }, o.label),
          o.description && h('span', { className: 'gds-choice-desc' }, o.description)));
    })));
}
