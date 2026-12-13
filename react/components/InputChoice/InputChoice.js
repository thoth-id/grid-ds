// @exports InputChoice
var InputChoice = inputField(function InputChoice(p, ref) {
  var id = inputId(p), auto = useId(), name = p.name || auto;
  var multi = !!p.multiple, opts = p.options || [];
  var vs = useControlled(p.value, p.defaultValue != null ? p.defaultValue : (multi ? [] : null)), value = vs[0], setValue = vs[1];
  var frozen = p.locked || p.disabled;
  function isOn(v) { return multi ? value.indexOf(v) >= 0 : value === v; }
  var stop = inputGroupStop(opts, isOn);
  function toggle(v) {
    if (frozen) return;
    var next = multi ? (isOn(v) ? value.filter(function (x) { return x !== v; }) : value.concat(v)) : v;
    setValue(next);
    if (p.onValueChange) p.onValueChange(next);
  }
  function onKey(e) {
    inputCall(p, 'onKeyDown', e);
    if (p.locked) inputLockKeys(e);
  }
  var group = h('fieldset', Object.assign(inputGroupAttrs(p, id), {
    className: 'gds-choices', role: multi ? undefined : 'radiogroup', onKeyDown: onKey,
    'aria-required': !multi && p.required || undefined, 'aria-readonly': !multi && p.locked || undefined
  }),
    p.label && h('legend', { className: 'gds-label' }, p.label),
    h('div', { className: 'gds-choices-grid', style: p.minWidth ? { '--gds-min': p.minWidth + 'px' } : undefined }, opts.map(function (o, i) {
      var off = o.disabled || p.disabled;
      return h('label', { key: o.value, className: cx('gds-choice', off && 'is-disabled') },
        h('input', {
          type: multi ? 'checkbox' : 'radio', name: name, value: o.value, checked: isOn(o.value), disabled: off || undefined,
          ref: i === stop ? ref : undefined, autoFocus: i === stop ? p.autoFocus : undefined,
          'aria-readonly': multi && p.locked || undefined, className: 'gds-check-input', onChange: function () { toggle(o.value); }
        }),
        h('span', { className: multi ? 'gds-check-box' : 'gds-radio-dot', 'aria-hidden': true }, multi && h(Icon, { name: 'check', className: 'gds-check-mark', size: 12 })),
        h('span', { className: 'gds-choice-text' },
          h('span', { className: 'gds-choice-title' }, o.label),
          o.description && h('span', { className: 'gds-choice-desc' }, o.description)));
    })));
  return inputWrap(Object.assign({}, p, { label: null }), id, group);
}, { empty: function (p) { return p.multiple ? [] : null; }, pick: true });
Input.Choice = InputChoice;
