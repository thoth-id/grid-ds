// @exports NotificationBell
function notifyCount(n) { return n > 99 ? '99+' : String(n); }

function NotificationBell(p) {
  var t = useT();
  var n = p.count || 0;
  var label = p.label || (n > 0
    ? notifyPlural(t, 'notify.bell.unread', n, 'Notifications, {n} unread', 'Notifications, {n} unread')
    : t('notify.title', 'Notifications'));
  var rest = omit(p, ['count', 'label', 'className']);
  return h(Button, Object.assign({ variant: 'ghost' }, rest, { className: cx('gds-btn--icon gds-nc-bell', p.className), 'aria-label': label }),
    h(Icon, { name: 'notifications' }),
    n > 0 && h('span', { className: 'gds-nc-badge', 'aria-hidden': true }, notifyCount(n)));
}
