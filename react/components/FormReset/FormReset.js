// @exports FormReset
function FormReset(p) {
  var ctx = useFormContext();
  return h(Button, Object.assign({ type: 'button' }, omit(p, ['children', 'onClick', 'disabled']), {
    disabled: ctx.submitting || p.disabled,
    onClick: function (e) { if (p.onClick) p.onClick(e); ctx.reset(); }
  }), p.children == null ? ctx.text('form.reset', 'Reset') : p.children);
}
