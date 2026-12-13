// @exports DropdownMenu
function DropdownMenu(p) {
  var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
  var wrap = useRef(null), btn = useRef(null), userOpen = useRef(false);
  useDismiss(wrap, open, function () { setOpen(false); });
  function close(refocus) { setOpen(false); if (refocus && btn.current) btn.current.focus(); }
  function show() { userOpen.current = true; setOpen(true); }
  return h('div', { className: 'gds-pop-wrap gds-inline', ref: wrap },
    h('button', {
      type: 'button', ref: btn,
      className: cx('gds-btn', 'gds-btn--' + (p.variant || 'secondary'), 'gds-btn--' + (p.size || 'md'), !p.label && 'gds-btn--icon'),
      'aria-haspopup': 'menu', 'aria-expanded': open,
      'aria-label': p.label ? undefined : p['aria-label'],
      onClick: function () { if (open) setOpen(false); else show(); },
      onKeyDown: function (e) { if (!open && ['ArrowDown', 'Enter', ' '].indexOf(e.key) >= 0) { e.preventDefault(); show(); } }
    },
      p.icon && h(Icon, { name: p.icon }),
      p.label,
      p.label && h(Icon, { name: 'caret' })),
    open && h(Menu, { items: p.items, onClose: close, autoFocus: userOpen.current, label: p.label || p['aria-label'], className: p.align === 'end' ? 'is-end' : '' }));
}
