// @exports Toaster, toast
var toasts = { items: [], subs: [], id: 0 };

function emitToasts() { toasts.subs.forEach(function (f) { f(toasts.items.slice()); }); }

function dismissToast(id) {
  var gone = toasts.items.filter(function (t) { return t.id === id; });
  if (!gone.length) return;
  toasts.items = toasts.items.filter(function (t) { return t.id !== id; });
  emitToasts();
  if (gone[0].onDismiss) gone[0].onDismiss();
}

function toast(t) {
  var id = ++toasts.id;
  var item = Object.assign({ id: id, tone: 'neutral', duration: 5000 }, typeof t === 'string' ? { title: t } : t);
  var all = toasts.items.concat(item);
  toasts.items = all.slice(-3);
  emitToasts();
  all.slice(0, -3).forEach(function (old) { if (old.onDismiss) old.onDismiss(); });
  if (item.duration !== Infinity) setTimeout(function () { dismissToast(id); }, item.duration);
  return id;
}

toast.dismiss = dismissToast;

function Toaster() {
  var t = useT();
  var s = useState(toasts.items), items = s[0], set = s[1];
  useEffect(function () {
    toasts.subs.push(set);
    return function () { toasts.subs = toasts.subs.filter(function (f) { return f !== set; }); };
  }, []);
  return h('div', { className: 'gds-toaster', role: 'region', 'aria-label': t('toast.region') }, items.map(function (x) {
    return h('div', { key: x.id, role: x.tone === 'danger' ? 'alert' : 'status', className: cx('gds-toast', 'gds-toast--' + x.tone) },
      x.tone !== 'neutral' && h(Icon, { name: ALERT_ICON[x.tone] }),
      h('div', { className: 'gds-toast-body' },
        h('strong', { className: 'gds-toast-title' }, x.title),
        x.description && h('div', { className: 'gds-toast-desc' }, x.description)),
      x.action && h(Button, { size: 'sm', onClick: function () { x.action.onClick(); dismissToast(x.id); } }, x.action.label),
      h('button', { type: 'button', className: 'gds-btn gds-btn--ghost gds-btn--sm gds-btn--icon', 'aria-label': t('toast.dismiss'), onClick: function () { dismissToast(x.id); } }, h(Icon, { name: 'close' })));
  }));
}
