// @exports ContextMenu
function ContextMenu(p) {
  var ps = useState(p.defaultPosition || null), pos = ps[0], setPos = ps[1];
  var anchor = useRef(null), area = useRef(null);
  useDismiss(anchor, !!pos, function () { setPos(null); });
  return h('div', {
    className: cx('gds-context', p.className), ref: area,
    onContextMenu: function (e) {
      e.preventDefault();
      var r = area.current.getBoundingClientRect();
      setPos({ x: e.clientX - r.left, y: e.clientY - r.top, user: true });
    }
  },
    p.children,
    pos && h('div', { className: 'gds-context-anchor', ref: anchor, style: { left: pos.x, top: pos.y } },
      h(Menu, { items: p.items, autoFocus: !!pos.user, label: p.label, style: { top: 0, left: 0 }, onClose: function () { setPos(null); } })));
}
