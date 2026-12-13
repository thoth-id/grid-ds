// @exports FormSubmit
function FormSubmit(p) {
  var ctx = useFormContext();
  return h(Button, Object.assign({ type: 'submit', variant: 'primary' }, omit(p, ['children', 'disabled']), {
    loading: ctx.submitting || p.loading,
    disabled: p.disabled
  }), p.children == null ? ctx.text('form.submit', 'Submit') : p.children);
}
