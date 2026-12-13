function Field(p) {
  var desc = p.error || p.hint;
  return h('div', { className: cx('gds-field', p.error && 'is-invalid', p.className), style: p.style },
    p.label && h('label', { className: 'gds-label', id: p.id && p.id + '-label', htmlFor: p.id }, p.label),
    p.children,
    desc && h('div', { className: p.error ? 'gds-error' : 'gds-hint', id: p.id + '-d' }, desc));
}
