// @exports Spinner
function Spinner(p) {
  var t = useT();
  var label = p.label === undefined ? t('spinner.loading') : p.label;
  return h('span', {
    className: cx('gds-spinner', 'gds-spinner--' + (p.size || 'md'), p.className),
    role: label ? 'status' : undefined,
    'aria-label': label || undefined,
    'aria-hidden': label ? undefined : true
  }, h('i'), h('i'), h('i'), h('i'));
}
