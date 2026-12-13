// @exports InputSlider
var InputSlider = inputField(function InputSlider(p, ref) {
  var id = inputId(p);
  var min = p.min == null ? 0 : p.min, max = p.max == null ? 100 : p.max;
  var vs = useControlled(p.value, p.defaultValue == null ? min : p.defaultValue), value = vs[0], setValue = vs[1];
  var pct = max > min ? (value - min) / (max - min) * 100 : 0;
  var head = (p.label || p.showValue !== false) && h('div', { className: 'gds-slider-head' },
    p.label && h('label', { className: 'gds-label', htmlFor: id }, p.label),
    p.showValue !== false && h('output', { className: 'gds-slider-val', htmlFor: id }, p.format ? p.format(value) : value));
  var el = h('input', Object.assign(inputAttrs(p, id), {
    type: 'range', ref: ref, min: min, max: max, step: p.step || 1, value: value, className: 'gds-slider', style: { '--p': pct + '%' },
    placeholder: undefined, autoComplete: undefined, required: undefined, readOnly: undefined,
    'aria-valuetext': p.format ? String(p.format(value)) : undefined,
    onChange: inputChain(p, 'onChange', function (e) {
      if (p.locked) return;
      var v = +e.target.value;
      setValue(v);
      if (p.onValueChange) p.onValueChange(v);
    }),
    onMouseDown: inputChain(p, 'onMouseDown', function (e) { if (p.locked) { e.preventDefault(); e.currentTarget.focus(); } }),
    onKeyDown: function (e) {
      inputCall(p, 'onKeyDown', e);
      if (p.locked) inputLockKeys(e);
    }
  }));
  return inputWrap(Object.assign({}, p, { label: null }), id, h(React.Fragment, null, head, el));
}, { empty: function (p) { return p.min == null ? 0 : p.min; }, pick: true });
Input.Slider = InputSlider;
