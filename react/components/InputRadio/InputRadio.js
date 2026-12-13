// @exports InputRadio
var InputRadio = inputField(function InputRadio(p, ref) {
  var id = inputId(p), auto = useId(), name = p.name || auto;
  var opts = p.options || [];
  var vs = useControlled(p.value, p.defaultValue == null ? null : p.defaultValue), value = vs[0], setValue = vs[1];
  var stop = inputGroupStop(opts, function (v) { return v === value; });
  var frozen = p.locked || p.disabled;
  function onKey(e) {
    inputCall(p, 'onKeyDown', e);
    if (p.locked) inputLockKeys(e);
  }
  var group = h('fieldset', Object.assign(inputGroupAttrs(p, id), {
    className: cx('gds-radios', p.orientation === 'horizontal' && 'is-row'), role: 'radiogroup',
    'aria-required': p.required || undefined, 'aria-readonly': p.locked || undefined, onKeyDown: onKey
  }),
    p.label && h('legend', { className: 'gds-label' }, p.label),
    opts.map(function (o, i) {
      return h('label', { key: o.value, className: cx('gds-check', (o.disabled || p.disabled) && 'is-disabled') },
        h('input', {
          type: 'radio', name: name, value: o.value, checked: value === o.value, disabled: o.disabled || p.disabled || undefined,
          ref: i === stop ? ref : undefined, autoFocus: i === stop ? p.autoFocus : undefined, className: 'gds-check-input',
          onChange: function () {
            if (frozen) return;
            setValue(o.value);
            if (p.onValueChange) p.onValueChange(o.value);
          }
        }),
        h('span', { className: 'gds-radio-dot', 'aria-hidden': true }),
        h('span', { className: 'gds-check-label' }, o.label));
    }));
  return inputWrap(Object.assign({}, p, { label: null }), id, group);
}, { empty: null, pick: true });
Input.Radio = InputRadio;
