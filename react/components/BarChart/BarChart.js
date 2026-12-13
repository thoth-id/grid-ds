// @exports BarChart
function BarChart(p) {
  var t = useT(), locale = useLocale(p.locale);
  var ref = useRef(null), w = chartsWidth(ref), refs = useRef([]);
  var hs = useState(null), hov = hs[0], setHov = hs[1];
  var fs = useState(null), foc = fs[0], setFoc = fs[1];
  var cs = useState(false), closed = cs[0], setClosed = cs[1];
  var horiz = p.orientation === 'horizontal', height = p.height || 240;
  var cats = p.categories || [];
  var series = p.series || [{ name: p.name || t('charts.value'), data: p.data || [] }];
  var ns = series.length, n = cats.length;
  var fmt = p.format || chartsFormat(locale), afmt = p.axisFormat || fmt;
  var vals = [0];
  series.forEach(function (s) { vals = vals.concat(s.data); });
  (p.thresholds || []).forEach(function (t) { vals.push(t.value); });
  var maxLen = 0;
  cats.forEach(function (c) { maxLen = Math.max(maxLen, String(c).length); });
  var mt = horiz && (p.thresholds || []).length ? 22 : 10, mr = 14, mb = 26;
  var plotH0 = height - mt - mb;
  var tk = chartsTicks(Math.min.apply(null, vals), Math.max.apply(null, vals), horiz ? 5 : Math.max(3, Math.min(6, Math.floor(plotH0 / 44) + 1)));
  var tickW = 0;
  tk.ticks.forEach(function (t) { tickW = Math.max(tickW, afmt(t).length); });
  var ml = horiz ? Math.min(150, Math.max(48, maxLen * 6.6 + 16)) : tickW * 7.2 + 14;
  var x0 = ml, x1 = w - mr, y0 = mt, y1 = height - mb;
  var sc = horiz
    ? function (v) { return x0 + (v - tk.lo) / (tk.hi - tk.lo) * (x1 - x0); }
    : function (v) { return y1 - (v - tk.lo) / (tk.hi - tk.lo) * (y1 - y0); };
  var band = (horiz ? (y1 - y0) : (x1 - x0)) / Math.max(1, n);
  var barW = Math.min(horiz ? 28 : 56, band * 0.72 / ns), total = barW * ns + (ns - 1);
  var rects = [];
  cats.forEach(function (c, ci) {
    var off = (horiz ? y0 : x0) + band * ci + (band - total) / 2;
    series.forEach(function (s, si) {
      var b = sc(s.data[ci]), o = off + si * (barW + 1), z = sc(0);
      rects.push(horiz
        ? { c: ci, s: si, x: Math.min(z, b), y: o, w: Math.abs(b - z), h: barW }
        : { c: ci, s: si, x: o, y: Math.min(z, b), w: barW, h: Math.abs(b - z) });
    });
  });
  var step = Math.max(1, Math.ceil((horiz ? 18 : maxLen * 6.6 + 10) / Math.max(1, band)));
  var act = closed ? null : hov !== null ? hov : foc ? foc.c : null;
  var focI = foc ? foc.c * ns + foc.s : 0;
  var title = p.label || t('charts.bar');
  var summary = ns > 1
    ? t('charts.barSummaryMulti', { label: title, n: n, names: series.map(function (s) { return s.name; }).join(' ' + t('charts.and') + ' ') })
    : t('charts.barSummary', { label: title, n: n });

  function focusBar(i) { if (refs.current[i]) refs.current[i].focus(); }
  function onKey(e, i) {
    if (e.key === 'Escape') { setClosed(true); setHov(null); return; }
    var j = chartsKey(e, i, n * ns);
    if (j !== null) { setClosed(false); focusBar(j); }
  }

  var body = null;
  if (w > 0) {
    var grid = tk.ticks.map(function (t) {
      var q = sc(t);
      return horiz
        ? h('g', { key: 'g' + t }, h('line', { x1: q, x2: q, y1: y0, y2: y1, className: 'gds-chart-grid' }), h('text', { x: q, y: y1 + 16, textAnchor: 'middle', className: 'gds-chart-tick' }, afmt(t)))
        : h('g', { key: 'g' + t }, h('line', { x1: x0, x2: x1, y1: q, y2: q, className: 'gds-chart-grid' }), h('text', { x: x0 - 8, y: q + 4, textAnchor: 'end', className: 'gds-chart-tick' }, afmt(t)));
    });
    var labels = cats.map(function (c, ci) {
      if (ci % step) return null;
      var m = (horiz ? y0 : x0) + band * (ci + 0.5);
      var txt = String(c);
      if (horiz && txt.length * 6.6 > ml - 16) txt = txt.slice(0, Math.floor((ml - 16) / 6.6) - 1) + '…';
      return horiz
        ? h('text', { key: 'c' + ci, x: x0 - 8, y: m + 4, textAnchor: 'end', className: 'gds-chart-cat' }, txt)
        : h('text', { key: 'c' + ci, x: m, y: y1 + 16, textAnchor: 'middle', className: 'gds-chart-cat' }, txt);
    });
    var hl = act !== null && (horiz
      ? h('rect', { x: x0, y: y0 + band * act, width: x1 - x0, height: band, className: 'gds-chart-hl' })
      : h('rect', { x: x0 + band * act, y: y0, width: band, height: y1 - y0, className: 'gds-chart-hl' }));
    var z = sc(0);
    var svg = h('svg', { className: 'gds-chart-svg', width: w, height: height, role: 'img', 'aria-label': summary },
      hl, grid,
      horiz ? h('line', { x1: z, x2: z, y1: y0, y2: y1, className: 'gds-chart-axis' }) : h('line', { x1: x0, x2: x1, y1: z, y2: z, className: 'gds-chart-axis' }),
      rects.map(function (r) { return h('rect', { key: r.c + '-' + r.s, x: r.x, y: r.y, width: r.w, height: r.h, fill: chartsStyle(r.s).c }); }),
      labels,
      chartsThresholds(p.thresholds, sc, horiz, x0, x1, y0, y1, fmt));
    var tip = null;
    if (act !== null) {
      var tx, ty;
      var ext = rects.slice(act * ns, act * ns + ns);
      if (horiz) {
        tx = Math.max.apply(null, ext.map(function (r) { return r.x + r.w; }));
        ty = y0 + band * act;
      } else {
        tx = x0 + band * (act + 0.5);
        ty = Math.min.apply(null, ext.map(function (r) { return r.y; })) - 8;
      }
      tip = chartsTip(String(cats[act]), series.map(function (s, si) { return { i: si, name: s.name, value: fmt(s.data[act]) }; }), tx, ty, w, 'bar');
    }
    body = h(React.Fragment, null, svg,
      h('div', { className: 'gds-chart-hit', role: 'group', 'aria-label': t('charts.barValues', { label: title }), onPointerLeave: function (e) { if (e.pointerType === 'mouse') setHov(null); } },
        cats.map(function (c, ci) {
          return h('div', {
            key: 'b' + ci, className: 'gds-chart-band',
            style: horiz ? { left: x0, top: y0 + band * ci, width: x1 - x0, height: band } : { left: x0 + band * ci, top: y0, width: band, height: y1 - y0 },
            onPointerMove: function () { setClosed(false); setHov(ci); },
            onPointerDown: function () { setClosed(false); setHov(ci); }
          });
        }),
        rects.map(function (r, i) {
          return h('div', {
            key: 'f' + i, ref: function (el) { refs.current[i] = el; },
            className: 'gds-chart-focus', role: 'img', tabIndex: i === focI ? 0 : -1,
            'aria-label': cats[r.c] + (ns > 1 ? ', ' + series[r.s].name : '') + ': ' + fmt(series[r.s].data[r.c]),
            style: { left: r.x - 2, top: r.y - 2, width: Math.max(r.w, 1) + 4, height: Math.max(r.h, 1) + 4 },
            onFocus: function () { setClosed(false); setFoc({ c: r.c, s: r.s }); },
            onBlur: function () { setFoc(null); },
            onKeyDown: function (e) { onKey(e, i); }
          });
        })),
      tip);
  }

  return h('div', { className: cx('gds-chart', p.className) },
    ns > 1 && chartsLegend(series, 'bar'),
    h('div', { ref: ref, className: 'gds-chart-plot', style: { height: height } }, body),
    chartsTable(title, [t('charts.category')].concat(series.map(function (s) { return s.name; })),
      cats.map(function (c, ci) { return [String(c)].concat(series.map(function (s) { return fmt(s.data[ci]); })); })));
}
