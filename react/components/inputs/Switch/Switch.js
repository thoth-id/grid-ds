// @exports Switch
function Switch(p) {
  var auto = useId(), id = p.id || auto;
  var vs = useControlled(p.checked, !!p.defaultChecked), on = vs[0], setOn = vs[1];
  return h('div', { className: cx('gds-switch-row', p.disabled && 'is-disabled', p.className) },
    h('button', {
      type: 'button', role: 'switch', id: id, disabled: p.disabled,
      'aria-checked': on, 'aria-label': p['aria-label'], 'aria-labelledby': p['aria-labelledby'], className: 'gds-switch',
      onClick: function () { setOn(!on); if (p.onChange) p.onChange(!on); }
    }, h('span', { className: 'gds-switch-thumb' })),
    p.label && h('label', { htmlFor: id, className: 'gds-check-label' }, p.label));
}
