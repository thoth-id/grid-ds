// @exports ActionSheet
function ActionSheet(p) {
  var t = useT();
  var actions = p.actions || [];
  var first = actions.findIndex(function (a) { return !a.disabled; });
  return h(BottomSheet, {
    open: p.open, defaultOpen: p.defaultOpen, onOpenChange: p.onOpenChange, trigger: p.trigger, contained: p.contained,
    title: p.title, label: p.label, snapPoints: ['auto'], hideClose: true, className: cx('gds-mob-actions', p.className)
  }, function (close) {
    return [
      p.description && h('p', { key: 'd', className: 'gds-mob-actions-desc' }, p.description),
      h('ul', { key: 'a', className: 'gds-mob-actions-list' }, actions.map(function (a, i) {
        return h('li', { key: i }, h('button', {
          type: 'button', disabled: a.disabled, 'data-autofocus': i === first ? true : undefined,
          className: cx('gds-mob-action', a.tone === 'danger' && 'is-danger'),
          onClick: function () { close(); if (a.onSelect) a.onSelect(); else if (p.onSelect) p.onSelect(a); }
        }, a.icon && h(Icon, { name: a.icon, size: 20 }), a.label));
      })),
      h('button', { key: 'c', type: 'button', className: 'gds-mob-action gds-mob-cancel', onClick: close }, p.cancelLabel || t('mobile.action.cancel', 'Cancel'))
    ];
  });
}
