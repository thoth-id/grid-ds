// @exports Skeleton
function Skeleton(p) {
  return h('span', { className: cx('gds-skeleton', p.className), style: { width: p.width, height: p.height }, 'aria-hidden': true });
}
