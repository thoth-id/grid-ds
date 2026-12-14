// @exports Alert
function Alert(p) {
  var tone = p.tone || 'neutral';
  var role = p.role !== undefined ? p.role : tone === 'danger' || tone === 'warning' ? 'alert' : 'status';
  return h('div', { role: role, className: cx('gds-alert', 'gds-alert--' + tone, p.className) },
    h(Icon, { name: ALERT_ICON[tone] }),
    h('div', { className: 'gds-alert-body' },
      p.title && h('strong', { className: 'gds-alert-title' }, p.title),
      p.children && h('div', { className: 'gds-alert-text' }, p.children)),
    p.action && h('div', { className: 'gds-alert-action' }, p.action));
}
