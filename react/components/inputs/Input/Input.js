// @exports Input
function Input(p) {
  var auto = useId(), id = p.id || auto;
  var rest = omit(p, ['label', 'hint', 'error', 'className', 'id', 'prefix', 'suffix']);
  var input = h('input', Object.assign({}, rest, {
    id: id,
    className: cx('gds-input', p.className),
    'aria-invalid': p.error ? true : undefined,
    'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined
  }));
  return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
    p.prefix || p.suffix
      ? h('div', { className: 'gds-affix' },
        p.prefix && h('span', { className: 'gds-addon' }, p.prefix),
        input,
        p.suffix && h('span', { className: 'gds-addon' }, p.suffix))
      : input);
}
