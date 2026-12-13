// @exports HoverCard
function HoverCard(p) {
  var vs = useControlled(p.open, !!p.defaultOpen), open = vs[0], setOpen = vs[1];
  var wrap = useRef(null), timer = useRef(0), auto = useId();
  useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
  function set(v) { setOpen(v); if (p.onOpenChange) p.onOpenChange(v); }
  function later(v, ms) {
    clearTimeout(timer.current);
    timer.current = setTimeout(function () { set(v); }, ms);
  }
  var openDelay = p.openDelay == null ? 700 : p.openDelay, closeDelay = p.closeDelay == null ? 300 : p.closeDelay;
  function mouse(e, v) { if (e.pointerType !== 'touch') later(v, v ? openDelay : closeDelay); }
  return h('span', {
    ref: wrap, className: 'gds-pop-wrap gds-inline',
    onPointerEnter: function (e) { mouse(e, true); },
    onPointerLeave: function (e) { mouse(e, false); },
    onFocus: function () { later(true, openDelay); },
    onBlur: function (e) { if (!wrap.current.contains(e.relatedTarget)) later(false, closeDelay); },
    onKeyDown: function (e) { if (e.key === 'Escape' && open) { e.stopPropagation(); clearTimeout(timer.current); set(false); } }
  },
    React.cloneElement(p.trigger, { 'aria-describedby': open ? auto : undefined }),
    open && h('div', {
      id: auto, className: cx('gds-pop gds-hovercard', p.align === 'end' && 'is-end', p.className),
      style: p.width ? { width: p.width } : undefined
    }, p.children));
}
