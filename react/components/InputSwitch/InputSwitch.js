// @exports InputSwitch
var InputSwitch = inputField(function InputSwitch(p, ref) {
  var id = inputId(p);
  var vs = useControlled(p.value, !!p.defaultValue), on = vs[0], setOn = vs[1];
  var frozen = p.locked || p.disabled;
  var row = h('div', { className: cx('gds-switch-row', p.disabled && 'is-disabled') },
    h('button', Object.assign(inputAttrs(p, id, { type: 'button' }), {
      ref: ref, role: 'switch', className: 'gds-switch', name: undefined, placeholder: undefined, autoComplete: undefined,
      required: undefined, readOnly: undefined, 'aria-required': p.required || undefined, 'aria-checked': on,
      onClick: inputChain(p, 'onClick', function () {
        if (frozen) return;
        setOn(!on);
        if (p.onValueChange) p.onValueChange(!on);
      })
    }), h('span', { className: 'gds-switch-thumb' })),
    p.label && h('label', { htmlFor: id, className: 'gds-check-label' }, p.label));
  var native = p.nativeProps && p.nativeProps.value;
  return inputWrap(Object.assign({}, p, { label: null }), id, h(React.Fragment, null, row, on && inputHidden(p.name, native || 'on', p.disabled)));
}, { empty: false, pick: true });
Input.Switch = InputSwitch;
