// @exports AppBar
function AppBar(p) {
  var t = useT();
  var bar = useRef(null), large = useRef(null);
  var cs = useState(false), collapsed = cs[0], setCollapsed = cs[1];
  var actions = (p.actions || []).slice(0, 2);
  var isLarge = !!p.large;
  useEffect(function () {
    if (!isLarge) { setCollapsed(false); return; }
    var target = (p.scrollRef && p.scrollRef.current) || window;
    function update() {
      if (!large.current || !bar.current) return;
      setCollapsed(large.current.getBoundingClientRect().bottom <= bar.current.getBoundingClientRect().bottom + 8);
    }
    update();
    target.addEventListener('scroll', update, { passive: true });
    return function () { target.removeEventListener('scroll', update); };
  }, [isLarge, p.scrollRef]);
  return h(React.Fragment, null,
    h('header', { ref: bar, className: cx('gds-mob-appbar', isLarge && 'has-large', collapsed && 'is-collapsed', p.className) },
      h('div', { className: 'gds-mob-appbar-row' },
        p.onBack && h(IconButton, { icon: 'arrow_back', variant: 'ghost', className: 'gds-mob-act gds-mob-back', 'aria-label': p.backLabel || t('mobile.back', 'Back'), onClick: p.onBack }),
        isLarge
          ? h('span', { className: 'gds-mob-appbar-title', 'aria-hidden': true }, p.title)
          : h('h1', { className: 'gds-mob-appbar-title' }, p.title),
        h('div', { className: 'gds-mob-appbar-actions' }, actions.map(function (a, i) {
          return h(IconButton, { key: i, icon: a.icon, variant: 'ghost', className: 'gds-mob-act', 'aria-label': a.label, onClick: a.onClick });
        })))),
    isLarge && h('div', { ref: large, className: 'gds-mob-large' }, h('h1', { className: 'gds-mob-large-title' }, p.title)));
}
