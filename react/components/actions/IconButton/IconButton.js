// @exports IconButton
function IconButton(p) {
  var rest = omit(p, ['icon']);
  return h(Button, Object.assign({}, rest, { className: cx('gds-btn--icon', p.className) }), h(Icon, { name: p.icon }));
}
