// @exports Popover
function Popover(p) {
  var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
  var wrap = useRef(null), timer = useRef(0), auto = useId();
  var hover = p.openOn === 'hover';
  useDismiss(wrap, open, function () { setOpen(false); });
  useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
  function later(v, ms) { clearTimeout(timer.current); timer.current = setTimeout(function () { setOpen(v); }, ms); }
  var trigger = React.cloneElement(p.trigger, hover
    ? { 'aria-describedby': open ? auto : undefined }
    : { onClick: function () { setOpen(!open); }, 'aria-expanded': open, 'aria-controls': auto, 'aria-haspopup': 'dialog' });
  return h('div', {
    className: 'gds-pop-wrap gds-inline', ref: wrap,
    onMouseEnter: hover ? function () { later(true, 300); } : undefined,
    onMouseLeave: hover ? function () { later(false, 150); } : undefined,
    onFocus: hover ? function () { later(true, 0); } : undefined,
    onBlur: hover ? function () { later(false, 0); } : undefined,
    onKeyDown: function (e) { if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false); } }
  },
    trigger,
    open && h('div', {
      id: auto, role: hover ? undefined : 'dialog', 'aria-label': hover ? undefined : p.label,
      className: cx('gds-pop gds-popover', p.align === 'end' && 'is-end'),
      style: p.width ? { width: p.width } : undefined
    }, p.children));
}
