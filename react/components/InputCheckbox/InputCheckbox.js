// @exports InputCheckbox
var InputCheckbox = inputField(function InputCheckbox(p, ref) {
  var id = inputId(p);
  var vs = useControlled(p.value, p.defaultValue === undefined ? false : p.defaultValue), value = vs[0], setValue = vs[1];
  var own = useRef(null), setRef = inputRef(ref, own);
  useEffect(function () { if (own.current) own.current.indeterminate = value == null; });
  var frozen = p.locked || p.disabled;
  var box = h('label', { className: cx('gds-check', p.disabled && 'is-disabled'), htmlFor: id },
    h('input', Object.assign(inputAttrs(p, id), {
      type: 'checkbox', ref: setRef, className: 'gds-check-input', checked: value === true, placeholder: undefined, readOnly: undefined,
      'aria-checked': value == null ? 'mixed' : undefined,
      onChange: inputChain(p, 'onChange', function (e) {
        if (frozen) { e.target.indeterminate = value == null; return; }
        var next = value !== true;
        setValue(next);
        if (p.onValueChange) p.onValueChange(next);
      })
    })),
    h('span', { className: 'gds-check-box', 'aria-hidden': true },
      h(Icon, { name: 'check', className: 'gds-check-mark', size: 12 }),
      h('span', { className: 'gds-check-dash' })),
    p.label && h('span', { className: 'gds-check-label' }, p.label));
  return inputWrap(Object.assign({}, p, { label: null }), id, box);
}, { empty: false, pick: true });
Input.Checkbox = InputCheckbox;
