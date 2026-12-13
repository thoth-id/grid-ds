// @exports CardGrid
function CardGrid(p) {
  return h('div', { className: cx('gds-cardgrid', p.className), style: p.minWidth ? { '--gds-min': p.minWidth + 'px' } : undefined }, p.children);
}
