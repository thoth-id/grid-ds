// @exports TabBar
function mobileCount(n) { return n > 99 ? '99+' : String(n); }

function TabBar(p) {
  var t = useT();
  var items = p.items || [];
  var vs = useControlled(p.value, p.defaultValue != null ? p.defaultValue : items[0] && items[0].value), value = vs[0], setValue = vs[1];
  function pick(v) { setValue(v); if (p.onChange) p.onChange(v); }
  function onKey(e) {
    var els = Array.prototype.slice.call(e.currentTarget.querySelectorAll('.gds-mob-tab:not(:disabled)'));
    var i = els.indexOf(document.activeElement), n = null;
    if (e.key === 'ArrowRight') n = els[(i + 1) % els.length];
    else if (e.key === 'ArrowLeft') n = els[(i - 1 + els.length) % els.length];
    else if (e.key === 'Home') n = els[0];
    else if (e.key === 'End') n = els[els.length - 1];
    if (!n) return;
    e.preventDefault();
    n.focus();
  }
  return h('nav', {
    'aria-label': p.label || t('mobile.tabbar.label', 'Main navigation'),
    className: cx('gds-mob-tabbar', p.fixed === false && 'is-static', p.className), onKeyDown: onKey
  },
    h('ul', { className: 'gds-mob-tabs' }, items.slice(0, 5).map(function (it) {
      var on = it.value === value;
      var count = it.badge > 0 ? it.badge : 0;
      var props = {
        className: cx('gds-mob-tab', on && 'is-on'), disabled: it.disabled,
        'aria-current': on ? 'page' : undefined, tabIndex: on || (value == null && it === items[0]) ? 0 : -1,
        'aria-label': count ? it.label + ', ' + count + ' ' + t('mobile.tabbar.unread', 'unread') : undefined,
        onClick: function (e) { pick(it.value); if (it.onClick) it.onClick(e); }
      };
      var inner = [
        h('span', { key: 'i', className: 'gds-mob-tab-icon' }, h(Icon, { name: it.icon, size: 24 }), count > 0 && h('span', { className: 'gds-mob-tab-badge', 'aria-hidden': true }, mobileCount(count))),
        h('span', { key: 'l', className: 'gds-mob-tab-label' }, it.label)
      ];
      return h('li', { key: it.value, className: 'gds-mob-tabs-item' },
        it.href ? h('a', Object.assign({ href: it.href }, props), inner) : h('button', Object.assign({ type: 'button' }, props), inner));
    })));
}
