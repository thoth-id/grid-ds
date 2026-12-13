// @exports Progress
function Progress(p) {
  var ind = p.value == null;
  return h('div', {
    className: cx('gds-progress', ind && 'is-indeterminate', p.tone && 'gds-progress--' + p.tone, p.className),
    role: 'progressbar', 'aria-label': p.label, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': ind ? undefined : p.value
  }, h('div', { className: 'gds-progress-bar', style: ind ? undefined : { width: Math.max(0, Math.min(100, p.value)) + '%' } }));
}
