// @exports FlowGraph
function flowTrace(edges, from, dir) {
  var seen = {}, hit = {}, stack = [from], a = dir === 'down' ? 'from' : 'to', b = dir === 'down' ? 'to' : 'from';
  seen[from] = true;
  while (stack.length) {
    var cur = stack.pop();
    edges.forEach(function (e, i) {
      if (e[a] !== cur) return;
      hit[i] = true;
      if (!seen[e[b]]) { seen[e[b]] = true; stack.push(e[b]); }
    });
  }
  return { nodes: seen, edges: hit };
}

function flowPath(x1, y1, x2, y2) {
  var dx = Math.max(24, Math.abs(x2 - x1) / 2);
  return 'M' + x1 + ',' + y1 + 'C' + (x1 + dx) + ',' + y1 + ' ' + (x2 - dx) + ',' + y2 + ' ' + x2 + ',' + y2;
}

function flowEdgeClass(style, tone) {
  return 'gds-flow-edge gds-flow-edge--' + (style || 'solid') + ' gds-flow-tone--' + (tone || 'ink');
}

function FlowGraph(p) {
  var t = useT();
  var columns = p.columns || [], nodes = p.nodes || [], edges = p.edges || [];
  var sv = useControlled(p.selected, p.defaultSelected), sel = sv[0] == null ? null : sv[0], setSel = sv[1];
  var curS = useState(null), cur = curS[0], setCur = curS[1];
  var geoS = useState(null), geo = geoS[0], setGeo = geoS[1];
  var msgS = useState(''), msg = msgS[0], setMsg = msgS[1];
  var inner = useRef(null), els = useRef({}), lastKey = useRef(''), prevSel = useRef(null);
  var uid = useId();
  var byId = {};
  nodes.forEach(function (n) { byId[n.id] = n; });
  var colNodes = columns.map(function (c) { return nodes.filter(function (n) { return n.column === c.id; }); });
  var nodeKey = nodes.map(function (n) { return n.id; }).join('|');

  function select(id) {
    setSel(id);
    if (p.onSelect) p.onSelect(id);
  }

  function measure() {
    var root = inner.current;
    if (!root) return;
    var r = root.getBoundingClientRect(), pos = {};
    Object.keys(els.current).forEach(function (id) {
      var el = els.current[id];
      if (!el) return;
      var b = el.getBoundingClientRect();
      pos[id] = { x1: Math.round((b.left - r.left) * 10) / 10, x2: Math.round((b.right - r.left) * 10) / 10, y: Math.round(((b.top + b.bottom) / 2 - r.top) * 10) / 10 };
    });
    var next = { w: root.offsetWidth, h: root.offsetHeight, pos: pos }, key = JSON.stringify(next);
    if (key === lastKey.current) return;
    lastKey.current = key;
    setGeo(next);
  }

  React.useLayoutEffect(measure);

  useEffect(function () {
    if (typeof ResizeObserver === 'undefined') return;
    var ro = new ResizeObserver(measure);
    ro.observe(inner.current);
    Object.keys(els.current).forEach(function (id) { if (els.current[id]) ro.observe(els.current[id]); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    return function () { ro.disconnect(); };
  }, [nodeKey]);

  var path = null;
  if (sel != null && byId[sel]) {
    var up = flowTrace(edges, sel, 'up'), down = flowTrace(edges, sel, 'down');
    path = { nodes: Object.assign({}, up.nodes, down.nodes), edges: Object.assign({}, up.edges, down.edges) };
  }

  useEffect(function () {
    if (sel === prevSel.current) return;
    prevSel.current = sel;
    var n = sel != null ? byId[sel] : null;
    if (!n) { setMsg(t('flow.cleared')); return; }
    var col = columns.filter(function (c) { return c.id === n.column; })[0];
    var fed = [], feeds = [];
    edges.forEach(function (e) {
      if (e.to === n.id && byId[e.from]) fed.push(byId[e.from].title);
      if (e.from === n.id && byId[e.to]) feeds.push(byId[e.to].title);
    });
    setMsg(t(col ? 'flow.selectedIn' : 'flow.selected', { title: n.title, column: col && col.label }) + ' ' +
      (fed.length ? t('flow.fedBy', { list: fed.join(', ') }) : t('flow.noInputs')) + ' ' +
      (feeds.length ? t('flow.feeds', { list: feeds.join(', ') }) : t('flow.noOutputs')));
  }, [sel]);

  var tabId = cur != null && byId[cur] ? cur : sel != null && byId[sel] ? sel : nodes[0] && nodes[0].id;

  function focusNode(id) {
    if (els.current[id]) els.current[id].focus();
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      if (sel != null) { e.preventDefault(); select(null); }
      return;
    }
    var t = e.target.closest && e.target.closest('[data-flow-node]');
    if (!t) return;
    var id = t.getAttribute('data-flow-node'), n = byId[id];
    if (!n) return;
    var ci = columns.map(function (c) { return c.id; }).indexOf(n.column);
    var next = null;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      var list = colNodes[ci], i = list.indexOf(n) + (e.key === 'ArrowDown' ? 1 : -1);
      next = list[Math.max(0, Math.min(list.length - 1, i))];
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      var step = e.key === 'ArrowRight' ? 1 : -1, j = ci + step;
      while (j >= 0 && j < columns.length && !colNodes[j].length) j += step;
      if (j < 0 || j >= columns.length) { e.preventDefault(); return; }
      var linked = {};
      edges.forEach(function (ed) {
        if (ed.from === id) linked[ed.to] = true;
        if (ed.to === id) linked[ed.from] = true;
      });
      var near = colNodes[j].filter(function (c) { return linked[c.id]; });
      var pool = near.length ? near : colNodes[j];
      var y = geo && geo.pos[id] ? geo.pos[id].y : 0;
      next = pool.slice().sort(function (a, b) {
        var ya = geo && geo.pos[a.id] ? geo.pos[a.id].y : 0, yb = geo && geo.pos[b.id] ? geo.pos[b.id].y : 0;
        return Math.abs(ya - y) - Math.abs(yb - y);
      })[0];
    } else if (e.key === 'Home' || e.key === 'End') {
      var l2 = colNodes[ci];
      next = e.key === 'Home' ? l2[0] : l2[l2.length - 1];
    }
    if (!next) return;
    e.preventDefault();
    focusNode(next.id);
  }

  function onRootClick(e) {
    if (sel != null && !(e.target.closest && e.target.closest('[data-flow-node]'))) select(null);
  }

  var minW = columns.length * 160 + Math.max(0, columns.length - 1) * 40;
  var head = (p.title || p.description || p.actions) && h('header', { className: 'gds-flow-head' },
    h('div', { className: 'gds-flow-headtext' },
      p.title && h('h3', { className: 'gds-card-title', id: uid + '-t' }, p.title),
      p.description && h('p', { className: 'gds-card-desc' }, p.description)),
    p.actions);

  return h('section', { className: cx('gds-flow', p.className), 'aria-labelledby': p.title ? uid + '-t' : undefined, 'aria-label': p.title ? undefined : p.label || t('flow.label') },
    head,
    h('div', { className: 'gds-flow-scroll gds-scroll' },
      h('div', { ref: inner, className: 'gds-flow-inner', style: { minWidth: minW }, onClick: onRootClick, onKeyDown: onKeyDown },
        geo && h('svg', { className: 'gds-flow-svg', width: geo.w, height: geo.h, viewBox: '0 0 ' + geo.w + ' ' + geo.h, 'aria-hidden': true, focusable: 'false' },
          edges.map(function (e, i) {
            var a = geo.pos[e.from], b = geo.pos[e.to];
            if (!a || !b) return null;
            var d = flowPath(a.x2, a.y, b.x1, b.y), solid = (e.style || 'solid') === 'solid';
            return h('g', { key: i, className: cx('gds-flow-edgeg', path && !path.edges[i] && 'is-dim') },
              h('path', { d: d, className: flowEdgeClass(e.style, e.tone) }),
              e.animated && solid && h('path', { d: d, className: 'gds-flow-flow gds-flow-tone--' + (e.tone || 'ink') }));
          })),
        h('div', { className: 'gds-flow-cols' },
          columns.map(function (c, ci) {
            return h('div', { key: c.id, role: 'group', 'aria-label': c.label, className: 'gds-flow-col' },
              h('div', { className: 'gds-flow-colhead' }, c.icon && h(Icon, { name: c.icon }), h('span', null, c.label)),
              h('div', { className: cx('gds-flow-colbody', c.align === 'start' && 'is-start') },
                colNodes[ci].map(function (n) {
                  var on = sel === n.id;
                  return h('button', {
                    key: n.id, type: 'button', ref: function (el) { els.current[n.id] = el; },
                    'data-flow-node': n.id, tabIndex: n.id === tabId ? 0 : -1, 'aria-pressed': on,
                    className: cx('gds-flow-node', 'gds-flow-tone--' + (n.tone || 'ink'), on && 'is-on', path && !path.nodes[n.id] && 'is-dim'),
                    onFocus: function () { setCur(n.id); },
                    onClick: function () { select(on ? null : n.id); }
                  },
                    n.icon && h(Icon, { name: n.icon, className: 'gds-flow-nodeicon' }),
                    h('span', { className: 'gds-flow-nodetext' },
                      h('span', { className: 'gds-flow-nodetitle' }, n.title),
                      n.subtitle && h('span', { className: 'gds-flow-nodesub' }, n.subtitle)));
                })));
          })))),
    p.legend && p.legend.length > 0 && h('ul', { className: 'gds-flow-legend' },
      p.legend.map(function (l, i) {
        return h('li', { key: i, className: 'gds-flow-legenditem' },
          h('svg', { width: 28, height: 8, viewBox: '0 0 28 8', 'aria-hidden': true, focusable: 'false' },
            h('path', { d: 'M0,4H28', className: flowEdgeClass(l.style, l.tone) })),
          h('span', null, l.label));
      })),
    h('div', { className: 'gds-sr', role: 'status', 'aria-live': 'polite' }, msg));
}
