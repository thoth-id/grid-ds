// @exports Group
function Group(p) {
  return h('div', {
    role: 'group',
    'aria-label': p.label,
    className: cx('gds-group', p.orientation === 'vertical' && 'gds-group--v', p.className)
  }, p.children);
}
