// @exports Popover
function Popover(p) {
  var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
  var wrap = useRef(null), panel = useRef(null), timer = useRef(0), fresh = useRef(!!p.defaultOpen), entered = useRef(false), auto = useId();
  var hover = p.openOn === 'hover';
  useDismiss(wrap, open, function () { setOpen(false); });
  useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
  useEffect(function () {
    if (!open) fresh.current = false;
    if (!open || hover) return;
    var trig = wrap.current.firstElementChild;
    if (!fresh.current) (panel.current.querySelector(OVERLAY_FOCUSABLE) || panel.current).focus({ preventScroll: true });
    return function () {
      var a = document.activeElement;
      if (entered.current && trig && trig.isConnected && (!a || a === document.body || (wrap.current && wrap.current.contains(a)))) trig.focus({ preventScroll: true });
      entered.current = false;
    };
  }, [open]);
  function later(v, ms) { clearTimeout(timer.current); timer.current = setTimeout(function () { setOpen(v); }, ms); }
  var trigger = React.cloneElement(p.trigger, hover
    ? { 'aria-describedby': open ? auto : undefined }
    : { onClick: overlayChain(p.trigger, function () { setOpen(!open); }), 'aria-expanded': open, 'aria-controls': auto, 'aria-haspopup': 'dialog' });
  return h('div', {
    className: 'gds-pop-wrap gds-inline', ref: wrap,
    onMouseEnter: hover ? function () { later(true, 300); } : undefined,
    onMouseLeave: hover ? function () { later(false, 150); } : undefined,
    onFocus: hover ? function () { later(true, 0); } : undefined,
    onBlur: hover ? function () { later(false, 0); } : function (e) { if (open && e.relatedTarget && !wrap.current.contains(e.relatedTarget)) setOpen(false); },
    onKeyDown: function (e) { if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false); } }
  },
    trigger,
    open && h('div', {
      id: auto, ref: panel, role: hover ? undefined : 'dialog', 'aria-label': hover ? undefined : p.label, tabIndex: hover ? undefined : -1, onFocus: function () { entered.current = true; },
      className: cx('gds-pop gds-popover', p.align === 'end' && 'is-end'),
      style: p.width ? { width: p.width } : undefined
    }, p.children));
}
