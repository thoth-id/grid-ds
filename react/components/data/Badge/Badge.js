// @exports Badge
function Badge(p) {
  return h('span', { className: cx('gds-badge', 'gds-badge--' + (p.tone || 'neutral'), p.className) },
    p.dot && h('span', { className: 'gds-badge-dot', 'aria-hidden': true }),
    p.children);
}
