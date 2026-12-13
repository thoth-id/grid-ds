// @exports Button
function Button(p) {
  var rest = omit(p, ['variant', 'size', 'loading', 'icon', 'className', 'children', 'disabled']);
  return h('button', Object.assign({ type: 'button' }, rest, {
    className: cx('gds-btn', 'gds-btn--' + (p.variant || 'secondary'), 'gds-btn--' + (p.size || 'md'), p.loading && 'is-loading', p.className),
    disabled: p.disabled || p.loading,
    'aria-busy': p.loading || undefined
  }),
    p.loading ? h(Spinner, { size: 'sm', label: null }) : p.icon ? h(Icon, { name: p.icon }) : null,
    p.children);
}
