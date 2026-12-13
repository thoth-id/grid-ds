// @exports Resizable, ResizablePanel
function ResizablePanel(p) {
  return h(React.Fragment, null, p.children);
}

function resizableInit(panels, given) {
  var free = 0, fixed = 0;
  var sizes = panels.map(function (c, i) {
    var v = given && given[i] != null ? given[i] : c.props.defaultSize;
    if (v == null) free++; else fixed += v;
    return v == null ? null : v;
  });
  var each = free ? Math.max(0, 100 - fixed) / free : 0;
  sizes = sizes.map(function (v) { return v == null ? each : v; });
  var sum = sizes.reduce(function (a, b) { return a + b; }, 0) || 1;
  return sizes.map(function (v) { return v * 100 / sum; });
}

function resizableRange(base, lims, i) {
  var sum = base[i] + base[i + 1];
  var lo = Math.max(lims[i].min, sum - lims[i + 1].max), hi = Math.min(lims[i].max, sum - lims[i + 1].min);
  return hi < lo ? { lo: base[i], hi: base[i] } : { lo: lo, hi: hi };
}

function resizableSplit(base, lims, i, want) {
  var r = resizableRange(base, lims, i), sum = base[i] + base[i + 1];
  var a = Math.max(r.lo, Math.min(r.hi, want)), next = base.slice();
  next[i] = a;
  next[i + 1] = sum - a;
  return next;
}

function Resizable(p) {
  var t = useT();
  var panels = React.Children.toArray(p.children).filter(React.isValidElement);
  var vertical = p.direction === 'vertical', auto = useId();
  var vs = useControlled(p.sizes, null), setSizes = vs[1];
  var sizes = vs[0] && vs[0].length === panels.length ? vs[0] : resizableInit(panels, p.defaultSizes);
  var ds = useState(-1), dragging = ds[0], setDragging = ds[1];
  var root = useRef(null), drag = useRef(null);
  var step = p.step || 5;
  var lims = panels.map(function (c) {
    return { min: c.props.minSize == null ? 10 : c.props.minSize, max: c.props.maxSize == null ? 100 : c.props.maxSize };
  });

  function commit(next) {
    setSizes(next);
    if (p.onLayout) p.onLayout(next.map(function (v) { return Math.round(v * 100) / 100; }));
  }
  function onDown(i, e) {
    if (e.button !== 0) return;
    var r = root.current.getBoundingClientRect();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* synthetic or finished pointer */ }
    e.currentTarget.focus();
    drag.current = {
      i: i, base: sizes.slice(), from: vertical ? e.clientY : e.clientX,
      avail: Math.max(1, (vertical ? r.height : r.width) - 2 - (panels.length - 1))
    };
    setDragging(i);
  }
  function onMove(e) {
    var d = drag.current;
    if (!d) return;
    var delta = ((vertical ? e.clientY : e.clientX) - d.from) / d.avail * 100;
    commit(resizableSplit(d.base, lims, d.i, d.base[d.i] + delta));
  }
  function onUp(e) {
    if (!drag.current) return;
    drag.current = null;
    setDragging(-1);
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (err) { /* already released */ }
  }
  function onKey(i, e) {
    var dec = vertical ? 'ArrowUp' : 'ArrowLeft', inc = vertical ? 'ArrowDown' : 'ArrowRight';
    var r = resizableRange(sizes, lims, i), want;
    if (e.key === dec) want = sizes[i] - step;
    else if (e.key === inc) want = sizes[i] + step;
    else if (e.key === 'Home') want = r.lo;
    else if (e.key === 'End') want = r.hi;
    else return;
    e.preventDefault();
    commit(resizableSplit(sizes, lims, i, want));
  }

  var kids = [];
  panels.forEach(function (c, i) {
    if (i) {
      var j = i - 1, r = resizableRange(sizes, lims, j);
      kids.push(h('div', {
        key: 'h' + j, role: 'separator', tabIndex: 0,
        'aria-orientation': vertical ? 'horizontal' : 'vertical',
        'aria-label': panels[j].props.label ? t('resizable.resize', { name: panels[j].props.label }) : t('resizable.resizePanels'),
        'aria-controls': auto + 'p' + j,
        'aria-valuenow': Math.round(sizes[j]), 'aria-valuemin': Math.round(r.lo), 'aria-valuemax': Math.round(r.hi),
        className: cx('gds-resize-handle', dragging === j && 'is-drag'),
        onPointerDown: function (e) { onDown(j, e); }, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onUp, onLostPointerCapture: onUp,
        onKeyDown: function (e) { onKey(j, e); }
      }));
    }
    kids.push(h('div', {
      key: 'p' + i, id: auto + 'p' + i, className: cx('gds-resize-panel', c.props.className),
      style: { flex: sizes[i] + ' 1 0px' }
    }, c.props.children));
  });

  return h('div', {
    ref: root, className: cx('gds-resize', vertical ? 'gds-resize--v' : 'gds-resize--h', dragging >= 0 && 'is-drag', p.className), style: p.style
  }, kids);
}
