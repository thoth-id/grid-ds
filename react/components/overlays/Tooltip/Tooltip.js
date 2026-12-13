// @exports Tooltip
function Tooltip(p) {
  var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
  var timer = useRef(0), auto = useId();
  useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
  function show() { clearTimeout(timer.current); timer.current = setTimeout(function () { setOpen(true); }, p.delay == null ? 400 : p.delay); }
  function hide() { clearTimeout(timer.current); setOpen(false); }
  return h('span', { className: 'gds-tip-wrap', onMouseEnter: show, onMouseLeave: hide, onFocus: show, onBlur: hide, onKeyDown: function (e) { if (e.key === 'Escape') hide(); } },
    React.cloneElement(p.children, { 'aria-describedby': open ? auto : undefined }),
    open && h('span', { id: auto, role: 'tooltip', className: cx('gds-tip', p.side === 'bottom' && 'is-bottom') }, p.content));
}
