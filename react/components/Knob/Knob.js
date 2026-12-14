// @exports Knob
function Knob(p) {
  var min = p.min == null ? 0 : p.min, max = p.max == null ? 100 : p.max, step = p.step || 1;
  var bipolar = !!p.bipolar && min < 0 && max > 0;
  var def = p.defaultValue != null ? p.defaultValue : bipolar ? 0 : min;
  var vs = useControlled(p.value, def), value = vs[0], setValue = vs[1];
  var ds = useState(false), drag = ds[0], setDrag = ds[1];
  var dial = useRef(null), wheel = useRef(null), dragRef = useRef(null);

  function commit(v) {
    v = audioSnap(v, min, max, step);
    if (v === value) return;
    setValue(v);
    if (p.onChange) p.onChange(v);
  }
  wheel.current = function (e) {
    if (document.activeElement !== dial.current || !e.deltaY) return;
    if (e.deltaY > 0 ? value <= min : value >= max) return;
    e.preventDefault();
    commit(value + (e.deltaY < 0 ? 1 : -1) * step * (e.shiftKey ? 1 : 5));
  };
  useEffect(function () {
    var el = dial.current;
    function onWheel(e) { if (!p.disabled) wheel.current(e); }
    el.addEventListener('wheel', onWheel, { passive: false });
    return function () { el.removeEventListener('wheel', onWheel); };
  }, [p.disabled]);

  var f = (value - min) / (max - min), c = bipolar ? -min / (max - min) : 0;
  var pt = function (fr, r) {
    var a = (-135 + 270 * fr) * Math.PI / 180;
    return [24 + r * Math.sin(a), 24 - r * Math.cos(a)];
  };
  var arc = function (a, b) {
    var lo = Math.min(a, b), hi = Math.max(a, b);
    if (hi - lo < 0.002) return null;
    var s = pt(lo, 17), e = pt(hi, 17);
    return 'M' + s[0].toFixed(2) + ' ' + s[1].toFixed(2) + 'A17 17 0 ' + ((hi - lo) * 270 > 180 ? 1 : 0) + ' 1 ' + e[0].toFixed(2) + ' ' + e[1].toFixed(2);
  };
  var tip = pt(f, 14), root = pt(f, 5);
  var shown = p.format ? p.format(value) : String(value);
  var text = typeof shown === 'string' ? shown : String(value);

  return h('div', { className: cx('gds-knob', 'gds-knob--' + (p.size || 'md'), p.layout === 'inline' && 'gds-knob--inline', p.disabled && 'is-disabled', p.className) },
    h('div', {
      ref: dial, id: p.id, role: 'slider', tabIndex: p.disabled ? -1 : 0, className: cx('gds-knob-dial', drag && 'is-drag'),
      'aria-label': p['aria-label'] || p.label, 'aria-valuemin': min, 'aria-valuemax': max, 'aria-valuenow': value, 'aria-valuetext': text,
      'aria-disabled': p.disabled || undefined,
      onPointerDown: function (e) {
        if (p.disabled || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        dragRef.current = { y: e.clientY, raw: value };
        setDrag(true);
      },
      onPointerMove: function (e) {
        var d = dragRef.current;
        if (!d) return;
        d.raw = audioClamp(d.raw + (d.y - e.clientY) * (max - min) / (e.shiftKey ? 1500 : 150), min, max);
        d.y = e.clientY;
        commit(d.raw);
      },
      onPointerUp: function () { dragRef.current = null; setDrag(false); },
      onPointerCancel: function () { dragRef.current = null; setDrag(false); },
      onKeyDown: function (e) {
        if (p.disabled) return;
        var v = audioKey(e, value, min, max, step);
        if (v == null) return;
        e.preventDefault();
        commit(v);
      },
      onDoubleClick: function () { if (!p.disabled) commit(def); }
    }, h('svg', { viewBox: '0 0 48 48', 'aria-hidden': true, focusable: 'false' },
      h('rect', { className: 'gds-knob-body', x: 0.5, y: 0.5, width: 47, height: 47 }),
      h('path', { className: 'gds-knob-track', d: arc(0, 1) }),
      bipolar && h('line', { className: 'gds-knob-mid', x1: 24, y1: 3.5, x2: 24, y2: 8 }),
      arc(c, f) && h('path', { className: 'gds-knob-arc', d: arc(c, f) }),
      h('line', { className: 'gds-knob-ind', x1: root[0], y1: root[1], x2: tip[0], y2: tip[1] }))),
    (p.label || p.showValue !== false) && h('div', { className: 'gds-knob-txt' },
      p.label && h('span', { className: 'gds-knob-lab' }, p.label),
      p.showValue !== false && h('output', { className: 'gds-knob-val' }, shown)));
}
