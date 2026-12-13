function Menu(p) {
  var ref = useRef(null);
  useEffect(function () {
    if (!p.autoFocus || !ref.current) return;
    var f = ref.current.querySelector('[role="menuitem"]:not([aria-disabled="true"])');
    if (f) f.focus();
  }, []);
  function onKey(e) {
    var list = Array.prototype.slice.call(ref.current.querySelectorAll('[role="menuitem"]:not([aria-disabled="true"])'));
    var i = list.indexOf(document.activeElement), n = null;
    if (e.key === 'ArrowDown') n = list[(i + 1) % list.length];
    else if (e.key === 'ArrowUp') n = list[(i - 1 + list.length) % list.length];
    else if (e.key === 'Home') n = list[0];
    else if (e.key === 'End') n = list[list.length - 1];
    else if (e.key === 'Escape') { e.preventDefault(); p.onClose(true); return; }
    else if (e.key === 'Tab') { p.onClose(false); return; }
    if (n) { e.preventDefault(); n.focus(); }
  }
  return h('div', { className: cx('gds-pop gds-menu', p.className), role: 'menu', ref: ref, style: p.style, 'aria-label': p.label, onKeyDown: onKey },
    p.items.map(function (it, i) {
      if (it.type === 'separator') return h('div', { key: i, role: 'separator', className: 'gds-menu-sep' });
      if (it.type === 'label') return h('div', { key: i, className: 'gds-menu-label' }, it.label);
      return h('button', {
        key: i, type: 'button', role: 'menuitem', tabIndex: -1,
        'aria-disabled': it.disabled || undefined,
        className: cx('gds-menu-item', it.danger && 'is-danger'),
        onClick: function () { if (it.disabled) return; if (it.onSelect) it.onSelect(); p.onClose(true); }
      },
        it.icon && h(Icon, { name: it.icon }),
        h('span', { className: 'gds-menu-text' }, it.label),
        it.shortcut && h('kbd', { className: 'gds-menu-kbd' }, it.shortcut));
    }));
}
