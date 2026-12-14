// @exports Tooltip
function tipInPortal(node) {
  var dom = ReactDOM || window.ReactDOM;
  return dom ? dom.createPortal(node, document.body) : node;
}

function Tooltip(p) {
  var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
  var ps = useState(null), pos = ps[0], setPos = ps[1];
  var wrap = useRef(null), timer = useRef(0), auto = useId();
  var bottom = p.side === 'bottom';
  useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
  React.useLayoutEffect(function () {
    if (!open) return;
    function place() {
      var r = wrap.current.getBoundingClientRect();
      var th = wrap.current.closest('[data-gds-theme]'), dn = wrap.current.closest('[data-gds-density]');
      setPos({ left: r.left + r.width / 2, top: bottom ? r.bottom + 6 : r.top - 6, theme: th && th.getAttribute('data-gds-theme'), density: dn && dn.getAttribute('data-gds-density') });
    }
    place();
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return function () { window.removeEventListener('scroll', place, true); window.removeEventListener('resize', place); };
  }, [open, bottom]);
  function show() { clearTimeout(timer.current); timer.current = setTimeout(function () { setOpen(true); }, p.delay == null ? 400 : p.delay); }
  function hide() { clearTimeout(timer.current); setOpen(false); }
  return h('span', { ref: wrap, className: 'gds-tip-wrap', onMouseEnter: show, onMouseLeave: hide, onFocus: show, onBlur: hide, onKeyDown: function (e) { if (e.key === 'Escape') hide(); } },
    React.cloneElement(p.children, { 'aria-describedby': open ? auto : undefined }),
    open && tipInPortal(h('span', { id: auto, role: 'tooltip', className: cx('gds-tip', bottom && 'is-bottom'), 'data-gds-theme': pos ? pos.theme || undefined : undefined, 'data-gds-density': pos ? pos.density || undefined : undefined, style: pos ? { left: pos.left, top: pos.top } : { visibility: 'hidden' } }, p.content)));
}
