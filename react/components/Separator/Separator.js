// @exports Separator
function Separator(p) {
  var v = p.orientation === 'vertical';
  return h(v ? 'span' : 'hr', { className: cx('gds-sep', v && 'gds-sep--v', p.className), role: v ? 'separator' : undefined, 'aria-orientation': v ? 'vertical' : undefined });
}
