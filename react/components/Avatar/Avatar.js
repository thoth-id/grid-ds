// @exports Avatar
function Avatar(p) {
  var t = useT();
  var fs = useState(false), failed = fs[0], setFailed = fs[1];
  var initials = (p.name || '').split(/\s+/).filter(Boolean).slice(0, 2).map(function (s) { return s.charAt(0); }).join('').toUpperCase();
  return h('span', { className: cx('gds-avatar', 'gds-avatar--' + (p.size || 'md'), p.className), role: 'img', 'aria-label': p.name || t('avatar.label') },
    p.src && !failed ? h('img', { src: p.src, alt: '', onError: function () { setFailed(true); } }) : (initials || h(Icon, { name: 'user' })));
}
