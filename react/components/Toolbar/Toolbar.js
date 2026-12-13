// @exports Toolbar
function Toolbar(p) {
  var ref = useRef(null), cur = useRef(0);
  var vertical = p.orientation === 'vertical';
  function controls() {
    return Array.prototype.slice.call(ref.current.querySelectorAll('button:not(:disabled):not([role="menuitem"]), a[href], [role="button"]:not([aria-disabled="true"])'));
  }
  function apply() {
    var list = controls();
    if (cur.current > list.length - 1) cur.current = Math.max(0, list.length - 1);
    list.forEach(function (el, i) {
      el.setAttribute('data-v', i);
      el.tabIndex = i === cur.current ? 0 : -1;
    });
  }
  useEffect(apply);

  function onKeyDown(e) {
    if (e.defaultPrevented || e.target.closest('[role="menu"], input, textarea, select, [contenteditable]')) return;
    var prev = vertical ? 'ArrowUp' : 'ArrowLeft', next = vertical ? 'ArrowDown' : 'ArrowRight';
    if ([prev, next, 'Home', 'End'].indexOf(e.key) < 0) return;
    var items = controls().map(function (el, i) { return { value: i }; });
    useRoving(items, cur.current, function (v) { cur.current = v; apply(); })(e);
  }
  function onFocus(e) {
    var i = controls().indexOf(e.target);
    if (i >= 0 && i !== cur.current) { cur.current = i; apply(); }
  }

  var kids = React.Children.map(p.children, function (c) {
    return c && c.type === Separator && !c.props.orientation
      ? React.cloneElement(c, { orientation: vertical ? 'horizontal' : 'vertical' })
      : c;
  });
  return h('div', {
    role: 'toolbar', 'aria-label': p.label, 'aria-orientation': vertical ? 'vertical' : 'horizontal',
    className: cx('gds-toolbar', vertical && 'gds-toolbar--v', p.className), ref: ref, onKeyDown: onKeyDown, onFocus: onFocus
  }, kids);
}
