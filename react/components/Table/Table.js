// @exports Table, TableToolbar
function checkBox() {
  return h('span', { className: 'gds-check-box', 'aria-hidden': true },
    h(Icon, { name: 'check', className: 'gds-check-mark', size: 12 }),
    h('span', { className: 'gds-check-dash' }));
}

var TableCtx = React.createContext(null);

var TABLE_OVERSCAN = 6;

function Table(p) {
  var t = useT();
  var cols = p.columns || [], rows = p.rows || [];
  var virtual = !!p.virtual, resizable = !!p.resizable, sticky = !!p.stickyHeader || virtual;
  var ss = useState(p.defaultSort || null), sort = ss[0], setSort = ss[1];
  var vs = useControlled(p.selected, p.defaultSelected || []), selected = vs[0], setSelectedRaw = vs[1];
  var ws = useState({}), widths = ws[0], setWidths = ws[1];
  var fs = useState(0), first = fs[0], setFirst = fs[1];
  var as = useState(0), active = as[0], setActive = as[1];
  var ms = useState({ rh: 36, hh: 36, vh: 400 }), metrics = ms[0], setMetrics = ms[1];
  var head = useRef(null), wrap = useRef(null), drag = useRef(null), pending = useRef(null), tries = useRef(0);
  function rowId(r, i) { return r.id != null ? r.id : i; }
  var ids = React.useMemo(function () { return rows.map(rowId); }, [rows]);
  var selSet = React.useMemo(function () { return new Set(selected); }, [selected]);
  var count = 0;
  ids.forEach(function (id) { if (selSet.has(id)) count++; });
  var all = ids.length > 0 && count === ids.length, some = count > 0 && !all;
  useEffect(function () { if (head.current) head.current.indeterminate = some; }, [some]);
  function setSelected(v) { setSelectedRaw(v); if (p.onSelectionChange) p.onSelectionChange(v); }
  function toggleRow(id) { setSelected(selSet.has(id) ? selected.filter(function (x) { return x !== id; }) : selected.concat(id)); }
  function sortBy(key) { setSort(!sort || sort.key !== key ? { key: key, dir: 'asc' } : sort.dir === 'asc' ? { key: key, dir: 'desc' } : null); }

  var shown = React.useMemo(function () {
    var list = rows.map(function (r, i) { return { r: r, id: ids[i] }; });
    if (sort) {
      var col = cols.find(function (c) { return c.key === sort.key; });
      var get = col && col.sortValue ? col.sortValue : function (r) { return r[sort.key]; };
      list.sort(function (a, b) {
        var x = get(a.r), y = get(b.r);
        var d = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
        return sort.dir === 'asc' ? d : -d;
      });
    }
    return list;
  }, [rows, ids, cols, sort]);
  var n = shown.length;
  var span = cols.length + (p.selectable ? 1 : 0);

  function colOf(key) { return cols.find(function (c) { return c.key === key; }); }
  function minOf(c) { return c.minWidth != null ? c.minWidth : 48; }
  function maxOf(c) { return c.maxWidth != null ? c.maxWidth : Infinity; }
  function measure() {
    var w = {};
    Array.prototype.forEach.call(wrap.current.querySelectorAll('thead th[data-col]'), function (th) { w[th.getAttribute('data-col')] = th.getBoundingClientRect().width; });
    return Object.assign({}, widths, w);
  }
  var aw = useState({}), autoW = aw[0], setAutoW = aw[1];
  React.useLayoutEffect(function () {
    if (!resizable || !wrap.current) return;
    var el = wrap.current;
    function read() {
      var w = {};
      Array.prototype.forEach.call(el.querySelectorAll('thead th[data-col]'), function (th) { w[th.getAttribute('data-col')] = Math.round(th.getBoundingClientRect().width); });
      setAutoW(w);
    }
    read();
    if (typeof ResizeObserver === 'undefined') return;
    var ro = new ResizeObserver(read);
    ro.observe(el);
    return function () { ro.disconnect(); };
  }, [resizable, cols.length]);
  function setWidth(key, w, base) {
    var o = Object.assign({}, base);
    o[key] = w;
    setWidths(o);
  }
  function dragStart(e, c) {
    if (e.button !== 0) return;
    e.preventDefault();
    var base = measure();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, key: c.key, x: e.clientX, w: base[c.key], base: base, last: base[c.key] };
    setWidths(base);
    e.currentTarget.classList.add('is-active');
  }
  function dragMove(e, c) {
    var d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    d.last = Math.round(Math.max(Math.min(minOf(c), d.w), Math.min(maxOf(c), d.w + e.clientX - d.x)));
    setWidth(d.key, d.last, d.base);
  }
  function dragEnd(e) {
    var d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    e.currentTarget.classList.remove('is-active');
    if (d.last !== Math.round(d.w) && p.onColumnResize) p.onColumnResize(d.key, d.last);
  }
  function resizeKey(e, c) {
    var k = e.key, base = measure(), cur = Math.round(base[c.key]), w;
    var step = e.shiftKey ? 50 : 10;
    if (k === 'ArrowRight') w = cur + step;
    else if (k === 'ArrowLeft') w = cur - step;
    else if (k === 'Home') w = minOf(c);
    else if (k === 'End' && maxOf(c) !== Infinity) w = maxOf(c);
    else return;
    e.preventDefault();
    w = Math.max(minOf(c), Math.min(maxOf(c), w));
    setWidth(c.key, w, base);
    if (w !== cur && p.onColumnResize) p.onColumnResize(c.key, w);
  }

  var rh = metrics.rh, hh = metrics.hh, vh = metrics.vh;
  var a = 0, b = n, act = -1;
  if (virtual) {
    var f = Math.min(first, Math.max(0, n - 1));
    a = Math.max(0, f - TABLE_OVERSCAN);
    b = Math.min(n, f + Math.ceil(vh / rh) + TABLE_OVERSCAN + 1);
    act = Math.max(a, Math.min(b - 1, active));
  }
  React.useLayoutEffect(function () {
    var el = wrap.current;
    if (!virtual || !el) return;
    var tr = el.querySelector('tbody tr[data-index]'), th = el.querySelector('thead');
    var next = { rh: tr ? tr.getBoundingClientRect().height || rh : rh, hh: th ? th.getBoundingClientRect().height : hh, vh: el.clientHeight || vh };
    if (Math.abs(next.rh - rh) > 0.5 || Math.abs(next.hh - hh) > 0.5 || next.vh !== vh) setMetrics(next);
  });
  useEffect(function () {
    var el = wrap.current;
    if (!virtual || !el || typeof ResizeObserver === 'undefined') return;
    var ro = new ResizeObserver(function () { setMetrics(function (m) { return el.clientHeight && el.clientHeight !== m.vh ? Object.assign({}, m, { vh: el.clientHeight }) : m; }); });
    ro.observe(el);
    return function () { ro.disconnect(); };
  }, [virtual]);
  useEffect(function () {
    var t = pending.current;
    if (t == null || !wrap.current) return;
    var el = wrap.current.querySelector('tr[data-index="' + t + '"]');
    if (el) { pending.current = null; el.focus({ preventScroll: true }); }
    else if (++tries.current > 3) pending.current = null;
  });
  function onScroll(e) {
    if (!virtual) return;
    var f = Math.floor(e.currentTarget.scrollTop / rh);
    if (f !== first) setFirst(f);
  }
  function goTo(t) {
    var el = wrap.current, top = el.scrollTop;
    if (t * rh < top) top = t * rh;
    else if (hh + (t + 1) * rh > top + el.clientHeight) top = hh + (t + 1) * rh - el.clientHeight;
    el.scrollTop = top;
    pending.current = t;
    tries.current = 0;
    setActive(t);
    setFirst(Math.floor(el.scrollTop / rh));
  }
  function rowKey(e) {
    if (e.target !== e.currentTarget) return;
    var i = +e.currentTarget.getAttribute('data-index'), k = e.key, page = Math.max(1, Math.floor((vh - hh) / rh) - 1), t;
    if (k === 'ArrowDown') t = i + 1;
    else if (k === 'ArrowUp') t = i - 1;
    else if (k === 'PageDown') t = i + page;
    else if (k === 'PageUp') t = i - page;
    else if (k === 'Home') t = 0;
    else if (k === 'End') t = n - 1;
    else if (k === ' ' && p.selectable) { e.preventDefault(); toggleRow(shown[i].id); return; }
    else return;
    e.preventDefault();
    goTo(Math.max(0, Math.min(n - 1, t)));
  }

  function renderRow(x, i) {
    var isSel = selSet.has(x.id);
    return h('tr', {
      key: x.id, className: isSel ? 'is-selected' : undefined,
      'data-index': virtual ? i : undefined, 'aria-rowindex': virtual ? i + 2 : undefined,
      tabIndex: virtual ? (i === act ? 0 : -1) : undefined,
      onFocus: virtual ? function () { if (active !== i) setActive(i); } : undefined,
      onKeyDown: virtual ? rowKey : undefined
    },
      p.selectable && h('td', { className: 'gds-table-check' },
        h('label', { className: 'gds-check' },
          h('input', { type: 'checkbox', className: 'gds-check-input', checked: isSel, tabIndex: virtual ? -1 : undefined, 'aria-label': t('table.selectRow'), onChange: function () { toggleRow(x.id); } }),
          checkBox())),
      cols.map(function (c) {
        return h('td', { key: c.key, className: c.numeric ? 'gds-tnum' : undefined, style: { textAlign: c.align } }, c.render ? c.render(x.r) : x.r[c.key]);
      }));
  }
  function spacer(key, px) {
    return h('tr', { key: key, className: 'gds-table-spacer', 'aria-hidden': true, style: { height: px } }, h('td', { colSpan: span, style: { height: px } }));
  }
  var body = [];
  if (n) {
    if (a > 0) body.push(spacer('sp-top', a * rh));
    for (var i = a; i < b; i++) body.push(renderRow(shown[i], i));
    if (b < n) body.push(spacer('sp-bottom', (n - b) * rh));
  } else body = h('tr', null, h('td', { colSpan: span, className: 'gds-table-empty' }, p.empty || t('table.empty')));

  var total = null;
  if (resizable && cols.length && cols.every(function (c) { return widths[c.key] != null; })) {
    total = cols.reduce(function (s, c) { return s + widths[c.key]; }, p.selectable ? 40 : 0);
  }
  var maxHeight = p.maxHeight != null ? p.maxHeight : virtual ? 400 : undefined;
  var ctx = { selected: selected, clear: function () { setSelected([]); } };
  var tb = typeof p.toolbar === 'function' ? p.toolbar(ctx) : p.toolbar;

  var grid = h('div', {
    ref: wrap, className: cx('gds-table-wrap', sticky && 'gds-scroll', !tb && p.className), style: maxHeight != null ? { maxHeight: maxHeight } : undefined, onScroll: virtual ? onScroll : undefined,
    tabIndex: sticky && !virtual ? 0 : undefined, role: sticky && !virtual && p.caption ? 'region' : undefined, 'aria-label': sticky && !virtual && p.caption ? p.caption : undefined
  },
    h('table', { className: cx('gds-table', sticky && 'gds-table--sticky', virtual && 'gds-table--virtual', resizable && 'gds-table--fixed'), style: total != null ? { width: total } : undefined, 'aria-rowcount': virtual && n ? n + 1 : undefined },
      p.caption && h('caption', { className: 'gds-sr' }, p.caption),
      h('thead', null, h('tr', { 'aria-rowindex': virtual ? 1 : undefined },
        p.selectable && h('th', { scope: 'col', className: 'gds-table-check' },
          h('label', { className: 'gds-check' },
            h('input', { type: 'checkbox', ref: head, className: 'gds-check-input', checked: all, 'aria-label': t('table.selectAll'), onChange: function () { setSelected(all ? [] : ids); } }),
            checkBox())),
        cols.map(function (c) {
          var on = sort && sort.key === c.key;
          var name = typeof c.label === 'string' ? c.label : c.key;
          return h('th', {
            key: c.key, scope: 'col', 'data-col': c.key, style: { width: widths[c.key] != null ? widths[c.key] : c.width, textAlign: c.align },
            'aria-sort': on ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined
          }, c.sortable
            ? h('button', { type: 'button', className: 'gds-sort', onClick: function () { sortBy(c.key); } },
              c.label, h(Icon, { name: 'caret', className: cx('gds-sort-icon', on && 'is-' + sort.dir) }))
            : c.label,
            resizable && c.resizable !== false && h('span', {
              role: 'separator', 'aria-orientation': 'vertical', 'aria-label': t('table.resize', { name: name }), tabIndex: 0, className: 'gds-col-resize',
              'aria-valuenow': widths[c.key] != null ? Math.round(widths[c.key]) : autoW[c.key], 'aria-valuemin': minOf(c), 'aria-valuemax': maxOf(c) === Infinity ? undefined : maxOf(c),
              onFocus: function () { if (widths[c.key] == null) setWidths(measure()); },
              onPointerDown: function (e) { dragStart(e, c); }, onPointerMove: function (e) { dragMove(e, c); },
              onPointerUp: dragEnd, onPointerCancel: dragEnd, onLostPointerCapture: dragEnd,
              onKeyDown: function (e) { resizeKey(e, c); }
            }));
        }))),
      h('tbody', null, body)));

  return tb
    ? h(TableCtx.Provider, { value: ctx }, h('div', { className: cx('gds-table-box', p.className) }, tb, grid))
    : grid;
}

function TableToolbar(p) {
  var t = useT();
  var ctx = React.useContext(TableCtx);
  var qs = useControlled(p.search, p.defaultSearch || ''), q = qs[0], setQ = qs[1];
  var selCount = p.selectedCount != null ? p.selectedCount : ctx ? ctx.selected.length : 0;
  var clear = p.onClearSelection || (ctx && ctx.clear);
  return h('div', { className: cx('gds-table-toolbar', selCount > 0 && 'is-selecting', p.className) },
    h('div', { className: 'gds-table-tools' },
      p.onSearchChange && h('div', { className: 'gds-table-search' },
        h(Input, {
          type: 'search', value: q, placeholder: p.searchPlaceholder || t('table.search'), 'aria-label': p.searchLabel || t('table.search'), prefix: h(Icon, { name: 'search' }),
          onChange: function (e) { setQ(e.target.value); p.onSearchChange(e.target.value); }
        })),
      p.filters && h(ToggleGroup, {
        items: p.filters, type: p.filterType, label: p.filterLabel || t('table.filters'), value: p.filterValue, defaultValue: p.defaultFilterValue, onChange: p.onFilterChange
      })),
    h('div', { className: 'gds-table-tools' },
      h('span', { className: 'gds-table-count', role: 'status' }, selCount > 0 ? t('table.selected', { n: selCount }) : null),
      selCount > 0 ? p.bulkActions : p.children,
      selCount > 0 && clear && h(Button, { variant: 'ghost', onClick: clear }, t('table.clear'))));
}
