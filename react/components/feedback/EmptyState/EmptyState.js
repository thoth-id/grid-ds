// @exports EmptyState
function EmptyState(p) {
  return h('div', { className: cx('gds-empty-state', p.className) },
    h('span', { className: 'gds-empty-icon', 'aria-hidden': true }, h(Icon, { name: p.icon || 'inbox', size: 20 })),
    h('p', { className: 'gds-empty-title' }, p.title),
    p.description && h('p', { className: 'gds-empty-desc' }, p.description),
    p.action && h('div', { className: 'gds-empty-action' }, p.action));
}
