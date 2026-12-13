// @exports Slider
function Slider(p) {
  var auto = useId(), id = p.id || auto;
  var min = p.min == null ? 0 : p.min, max = p.max == null ? 100 : p.max;
  var vs = useControlled(p.value, p.defaultValue == null ? min : p.defaultValue), value = vs[0], setValue = vs[1];
  var pct = (value - min) / (max - min) * 100;
  return h('div', { className: cx('gds-field', p.className) },
    (p.label || p.showValue !== false) && h('div', { className: 'gds-slider-head' },
      p.label && h('label', { className: 'gds-label', htmlFor: id }, p.label),
      p.showValue !== false && h('output', { className: 'gds-slider-val', htmlFor: id }, p.format ? p.format(value) : value)),
    h('input', {
      type: 'range', id: id, min: min, max: max, step: p.step || 1, value: value, disabled: p.disabled,
      className: 'gds-slider', style: { '--p': pct + '%' },
      onChange: function (e) { var v = +e.target.value; setValue(v); if (p.onChange) p.onChange(v); }
    }));
}
