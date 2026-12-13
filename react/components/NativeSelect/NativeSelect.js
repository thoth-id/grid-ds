// @exports NativeSelect
function NativeSelect(p) {
  var auto = useId(), id = p.id || auto;
  var rest = omit(p, ['label', 'hint', 'error', 'className', 'id', 'options', 'placeholder']);
  return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
    h('div', { className: 'gds-native' },
      h('select', Object.assign({}, rest, {
        id: id, className: cx('gds-input gds-native-select', p.className),
        'aria-invalid': p.error ? true : undefined,
        'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined
      }),
        p.placeholder && h('option', { value: '', disabled: true }, p.placeholder),
        (p.options || []).map(function (o) { return h('option', { key: o.value, value: o.value, disabled: o.disabled }, o.label); })),
      h(Icon, { name: 'caret', className: 'gds-native-icon' })));
}
