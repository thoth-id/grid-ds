// @exports FormError
function FormError(p) {
  var ctx = useFormContext();
  var addSlot = ctx.addSlot;
  useEffect(function () { return addSlot(); }, []);
  return ctx.formError ? h(Alert, { tone: 'danger', className: cx('gds-form-error', p.className) }, ctx.formError) : null;
}
