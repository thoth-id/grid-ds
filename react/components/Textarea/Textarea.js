// @exports Textarea
function Textarea(p) {
  var auto = useId(), id = p.id || auto;
  var rest = omit(p, ['label', 'hint', 'error', 'className', 'id']);
  return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
    h('textarea', Object.assign({ rows: 4 }, rest, {
      id: id,
      className: cx('gds-input gds-textarea', p.className),
      'aria-invalid': p.error ? true : undefined,
      'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined
    })));
}
