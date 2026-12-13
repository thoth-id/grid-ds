// @exports Menubar
function Menubar(p) {
  var menus = p.menus || [];
  var os = useState(p.defaultOpen != null ? p.defaultOpen : -1), open = os[0], setOpen = os[1];
  var cs = useState(0), cur = cs[0], setCur = cs[1];
  var root = useRef(null), btns = useRef([]), viaKey = useRef(false);
  useDismiss(root, open >= 0, function () { setOpen(-1); });

  function show(i, kb) { viaKey.current = !!kb; setCur(i); setOpen(i); }
  function onBlur(e) {
    if (open >= 0 && e.relatedTarget && !root.current.contains(e.relatedTarget)) setOpen(-1);
  }
  function onKeyDown(e) {
    var k = e.key;
    if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].indexOf(k) < 0) return;
    var inMenu = !!(e.target.closest && e.target.closest('[role="menu"]'));
    if (inMenu && (k === 'Home' || k === 'End')) return;
    var i = inMenu ? open : btns.current.indexOf(e.target), n = menus.length;
    if (i < 0) return;
    var to = k === 'ArrowRight' ? (i + 1) % n : k === 'ArrowLeft' ? (i - 1 + n) % n : k === 'Home' ? 0 : n - 1;
    e.preventDefault();
    if (open >= 0) show(to, true);
    else { setCur(to); btns.current[to].focus(); }
  }

  return h('div', { role: 'menubar', 'aria-label': p.label, className: cx('gds-menubar', p.className), ref: root, onKeyDown: onKeyDown, onBlur: onBlur },
    menus.map(function (m, i) {
      return h('div', { key: i, className: 'gds-pop-wrap gds-menubar-menu' },
        h('button', {
          type: 'button', role: 'menuitem', 'aria-haspopup': 'menu', 'aria-expanded': open === i,
          tabIndex: cur === i ? 0 : -1, className: 'gds-menubar-trigger',
          ref: function (el) { btns.current[i] = el; },
          onFocus: function () { setCur(i); },
          onClick: function () { if (open === i) setOpen(-1); else show(i, false); },
          onPointerEnter: function (e) { if (open >= 0 && open !== i && e.pointerType === 'mouse') show(i, false); },
          onKeyDown: function (e) {
            if (['ArrowDown', 'ArrowUp', 'Enter', ' '].indexOf(e.key) < 0) return;
            e.preventDefault();
            if (open !== i) { show(i, true); return; }
            var list = e.currentTarget.parentNode.querySelectorAll('[role="menu"] [role="menuitem"]:not([aria-disabled="true"])');
            var t = list[e.key === 'ArrowUp' ? list.length - 1 : 0];
            if (t) t.focus();
          }
        }, m.label),
        open === i && h(Menu, {
          items: m.items, label: m.label, autoFocus: viaKey.current, className: 'gds-menubar-pop',
          onClose: function (refocus) { setOpen(-1); if (refocus && btns.current[i]) btns.current[i].focus(); }
        }));
    }));
}
