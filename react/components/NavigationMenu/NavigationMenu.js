// @exports NavigationMenu
function NavigationMenu(p) {
  var t = useT();
  var items = p.items || [];
  var auto = useId();
  var os = useState(p.defaultOpen != null ? p.defaultOpen : -1), open = os[0], setOpen = os[1];
  var root = useRef(null), timer = useRef(0), pinned = useRef(false), wantFocus = useRef(false);

  function stop() { clearTimeout(timer.current); }
  function close() { stop(); pinned.current = false; setOpen(-1); }
  function later(v, ms) {
    stop();
    timer.current = setTimeout(function () { if (v < 0) pinned.current = false; wantFocus.current = false; setOpen(v); }, ms);
  }
  useDismiss(root, open >= 0, close);
  useEffect(function () { return stop; }, []);
  function focusPanel() {
    var a = root.current.querySelector('.gds-navmenu-panel a');
    if (a) a.focus();
  }
  useEffect(function () {
    if (!wantFocus.current) return;
    wantFocus.current = false;
    focusPanel();
  }, [open]);

  function tops() { return Array.prototype.slice.call(root.current.querySelectorAll('[data-top]')); }
  function onKeyDown(e) {
    var k = e.key, t = e.target;
    if (k === 'Escape' && open >= 0) {
      e.preventDefault();
      var back = root.current.querySelector('[data-top="' + open + '"]');
      close();
      if (back) back.focus();
      return;
    }
    var panel = t.closest && t.closest('.gds-navmenu-panel');
    if (panel) {
      var links = Array.prototype.slice.call(panel.querySelectorAll('a')), i = links.indexOf(t), to = null;
      if (k === 'ArrowDown' || k === 'ArrowRight') to = links[(i + 1) % links.length];
      else if (k === 'ArrowUp' || k === 'ArrowLeft') to = links[(i - 1 + links.length) % links.length];
      else if (k === 'Home') to = links[0];
      else if (k === 'End') to = links[links.length - 1];
      if (to) { e.preventDefault(); to.focus(); }
      return;
    }
    var all = tops(), at = all.indexOf(t), n = all.length;
    if (at < 0) return;
    var next = k === 'ArrowRight' ? (at + 1) % n : k === 'ArrowLeft' ? (at - 1 + n) % n : k === 'Home' ? 0 : k === 'End' ? n - 1 : -1;
    if (next >= 0) {
      e.preventDefault();
      all[next].focus();
      if (open >= 0) { var ni = +all[next].getAttribute('data-top'); if (items[ni].links) setOpen(ni); else close(); }
    } else if (k === 'ArrowDown' && items[+t.getAttribute('data-top')].links) {
      e.preventDefault();
      pinned.current = true;
      var ti = +t.getAttribute('data-top');
      if (open === ti) focusPanel();
      else { wantFocus.current = true; setOpen(ti); }
    }
  }
  function onBlur(e) {
    if (open >= 0 && e.relatedTarget && !root.current.contains(e.relatedTarget)) close();
  }

  return h('nav', { 'aria-label': p.label || t('navigationMenu.label'), className: cx('gds-navmenu', p.className), ref: root, onKeyDown: onKeyDown, onBlur: onBlur },
    h('ul', { className: 'gds-navmenu-list' }, items.map(function (it, i) {
      var links = it.links, on = open === i, pid = auto + 'p' + i;
      var cols = links && (it.columns || (links.length > 3 ? 2 : 1));
      return h('li', {
        key: i, className: 'gds-navmenu-item',
        onPointerEnter: function (e) {
          if (e.pointerType !== 'mouse') return;
          if (links) { if (open >= 0 && !on) { stop(); wantFocus.current = false; setOpen(i); } else if (!on) later(i, 100); else stop(); }
          else if (open >= 0 && !pinned.current) later(-1, 150);
        },
        onPointerLeave: function (e) { if (e.pointerType === 'mouse' && links && !pinned.current) later(-1, 150); }
      },
        links
          ? h('button', {
            type: 'button', 'data-top': i, className: 'gds-navmenu-top', 'aria-expanded': on, 'aria-controls': on ? pid : undefined,
            onClick: function (e) {
              stop();
              if (on && pinned.current) { close(); return; }
              pinned.current = true;
              if (e.detail === 0 && on) { focusPanel(); return; }
              wantFocus.current = e.detail === 0;
              setOpen(i);
            }
          }, it.label, h(Icon, { name: 'caret' }))
          : h('a', { href: it.href, 'data-top': i, className: 'gds-navmenu-top', 'aria-current': it.active ? 'page' : undefined, onClick: it.onClick }, it.label),
        on && links && h('div', { id: pid, className: cx('gds-pop gds-navmenu-panel', it.align === 'end' && 'is-end'), 'data-cols': cols, style: { '--cols': cols } },
          h('ul', { className: 'gds-navmenu-links' }, links.map(function (l, j) {
            return h('li', { key: j },
              h('a', { href: l.href, className: 'gds-navmenu-link', 'aria-current': l.active ? 'page' : undefined, onClick: l.onClick },
                l.icon && h(Icon, { name: l.icon }),
                h('span', { className: 'gds-navmenu-link-text' },
                  h('span', { className: 'gds-navmenu-link-title' }, l.label),
                  l.description && h('span', { className: 'gds-navmenu-link-desc' }, l.description))));
          }))));
    })));
}
