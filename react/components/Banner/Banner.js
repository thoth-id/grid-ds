// @exports Banner
var BANNER_ICON = { neutral: 'info', info: 'info', warning: 'warning', danger: 'danger' };

function Banner(p) {
  var t = useT();
  var hs = useState(false), hidden = hs[0], setHidden = hs[1];
  var tone = p.tone || 'neutral';
  if (hidden) return null;
  return h('div', { role: tone === 'danger' || tone === 'warning' ? 'alert' : 'status', className: cx('gds-banner', 'gds-banner--' + tone, p.sticky && 'is-sticky', p.className) },
    h(Icon, { name: p.icon || BANNER_ICON[tone] }),
    h('div', { className: 'gds-banner-text' }, p.title && h('strong', { className: 'gds-banner-title' }, p.title), p.children),
    p.action && h('div', { className: 'gds-banner-action' }, p.action),
    p.dismissible && h(IconButton, {
      icon: 'close', variant: 'ghost', size: 'sm', 'aria-label': t('extras.banner.dismiss', 'Dismiss'),
      onClick: function () { setHidden(true); if (p.onDismiss) p.onDismiss(); }
    }));
}
