// @exports Toggle
function Toggle(p) {
  var vs = useControlled(p.pressed, !!p.defaultPressed), on = vs[0], setOn = vs[1];
  var rest = omit(p, ['pressed', 'defaultPressed', 'onChange', 'icon', 'className', 'children', 'size']);
  return h('button', Object.assign({ type: 'button' }, rest, {
    'aria-pressed': on,
    className: cx('gds-btn gds-toggle', 'gds-btn--' + (p.size || 'md'), !p.children && 'gds-btn--icon', p.className),
    onClick: function () { setOn(!on); if (p.onChange) p.onChange(!on); }
  }), p.icon && h(Icon, { name: p.icon }), p.children);
}
