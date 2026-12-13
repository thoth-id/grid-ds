// @exports Dialog
function Dialog(p) {
  var t = useT();
  var vs = useControlled(p.open, !!p.defaultOpen), open = vs[0], setOpenRaw = vs[1];
  var panel = useRef(null), back = useRef(null), auto = useId();
  function setOpen(v) { setOpenRaw(v); if (p.onOpenChange) p.onOpenChange(v); }

  useEffect(function () {
    if (!open) return;
    back.current = document.activeElement;
    var f = panel.current.querySelector('[data-autofocus], input, select, textarea, .gds-dialog-foot button');
    (f || panel.current).focus({ preventScroll: true });
    return function () { if (back.current && back.current.focus) back.current.focus(); };
  }, [open]);

  function onKey(e) {
    if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); return; }
    if (e.key !== 'Tab') return;
    var f = panel.current.querySelectorAll('button:not(:disabled), input:not(:disabled), select, textarea, a[href], [tabindex="0"]');
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  function close() { setOpen(false); }

  return h(React.Fragment, null,
    p.trigger && React.cloneElement(p.trigger, { onClick: function () { setOpen(true); }, 'aria-haspopup': 'dialog' }),
    open && h('div', { className: cx('gds-overlay', p.side && 'gds-overlay--' + p.side), onPointerDown: function (e) { if (e.target === e.currentTarget && !p.alert) close(); } },
      h('div', {
        ref: panel, role: p.alert ? 'alertdialog' : 'dialog', 'aria-modal': true,
        'aria-labelledby': auto + 't', 'aria-describedby': p.description ? auto + 'd' : undefined,
        tabIndex: -1, className: cx('gds-dialog', p.side && 'gds-sheet gds-sheet--' + p.side), style: p.width ? { width: p.width } : undefined, onKeyDown: onKey
      },
        h('header', { className: 'gds-dialog-head' },
          h('h2', { id: auto + 't', className: 'gds-dialog-title' }, p.title),
          !p.alert && h('button', { type: 'button', className: 'gds-btn gds-btn--ghost gds-btn--icon gds-dialog-x', 'aria-label': t('dialog.close'), onClick: close }, h(Icon, { name: 'close' }))),
        (p.description || p.children) && h('div', { className: 'gds-dialog-body' },
          p.description && h('p', { id: auto + 'd', className: 'gds-dialog-desc' }, p.description),
          p.children),
        p.footer && h('footer', { className: 'gds-dialog-foot' }, typeof p.footer === 'function' ? p.footer(close) : p.footer))));
}
