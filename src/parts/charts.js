// @exports Sparkline, BarChart, LineChart
var CHARTS_SERIES = [
  { c: 'var(--gds-ink)', d: null },
  { c: 'var(--gds-ink-muted)', d: '5 3' },
  { c: 'var(--gds-ink-subtle)', d: '1.5 3' }
];
var CHARTS_TONE = { danger: 'var(--gds-danger)', warning: 'var(--gds-warning)', success: 'var(--gds-success)' };
var CHARTS_STEPS = [1, 2, 2.5, 5, 10];

function chartsStyle(i) { return CHARTS_SERIES[i % CHARTS_SERIES.length]; }

function chartsWidth(ref) {
  var st = useState(0);
  useEffect(function () {
    var el = ref.current;
    if (!el) return;
    function measure() { st[1](Math.round(el.getBoundingClientRect().width)); }
    measure();
    if (window.ResizeObserver) {
      var ro = new window.ResizeObserver(measure);
      ro.observe(el);
      return function () { ro.disconnect(); };
    }
    window.addEventListener('resize', measure);
    return function () { window.removeEventListener('resize', measure); };
  }, []);
  return st[0];
}

function chartsFormat(locale) {
  return function (v) { return Number(v).toLocaleString(locale); };
}

function chartsTicks(lo, hi, count) {
  if (hi === lo) { hi = lo + 1; }
  var raw = (hi - lo) / Math.max(1, count - 1);
  var mag = Math.pow(10, Math.floor(Math.log10(raw)));
  var step = mag;
  for (var i = 0; i < CHARTS_STEPS.length; i++) {
    step = CHARTS_STEPS[i] * mag;
    if (step >= raw) break;
  }
  var dec = Math.max(0, -Math.floor(Math.log10(step)) + 1);
  var a = Math.floor(lo / step + 1e-9) * step, b = Math.ceil(hi / step - 1e-9) * step;
  var ticks = [];
  for (var v = a; v <= b + step / 2; v += step) ticks.push(Number(v.toFixed(dec)));
  return { ticks: ticks, lo: ticks[0], hi: ticks[ticks.length - 1] };
}

function chartsPoint(x) {
  if (typeof x === 'number') return x;
  var s = String(x);
  if (s.length > 10) return new Date(s).getTime();
  var d = fromISO(s), a = s.split('-');
  return d && d.getMonth() === +a[1] - 1 && d.getDate() === +a[2] ? d.getTime() : NaN;
}

function chartsDateTicks(lo, hi, max, locale) {
  var plans = [{ d: 1 }, { d: 2 }, { d: 7 }, { d: 14 }, { m: 1 }, { m: 2 }, { m: 3 }, { m: 6 }, { m: 12 }, { m: 24 }, { m: 60 }];
  var start = new Date(lo), out = [], plan, i;
  if (!isFinite(lo) || !isFinite(hi)) return [];
  for (i = 0; i < plans.length; i++) {
    plan = plans[i];
    out = [];
    for (var k = 0; ; k++) {
      var t = plan.d ? addDays(start, k * plan.d) : addMonths(start, k * plan.m);
      if (t.getTime() > hi) break;
      out.push(t.getTime());
    }
    if (out.length <= max) break;
  }
  var opts = plan.d ? { day: 'numeric', month: 'short' } : { month: 'short', year: '2-digit' };
  return out.map(function (t) { return { t: t, label: new Date(t).toLocaleDateString(locale, opts) }; });
}

function chartsSwatch(i, kind) {
  var s = chartsStyle(i);
  return kind === 'bar'
    ? h('svg', { width: 8, height: 8, 'aria-hidden': true, className: 'gds-chart-sw' }, h('rect', { width: 8, height: 8, fill: s.c }))
    : h('svg', { width: 16, height: 8, 'aria-hidden': true, className: 'gds-chart-sw' }, h('line', { x1: 0, x2: 16, y1: 4, y2: 4, stroke: s.c, strokeWidth: 2, strokeDasharray: s.d || undefined }));
}

function chartsLegend(series, kind) {
  return h('ul', { className: 'gds-chart-legend' }, series.map(function (s, i) {
    return h('li', { key: i }, chartsSwatch(i, kind), s.name);
  }));
}

function chartsTip(title, rows, x, y, w, kind) {
  var flip = x > w / 2;
  return h('div', { className: 'gds-chart-tip', 'aria-hidden': true, style: { left: flip ? x - 10 : x + 10, top: Math.max(0, y), transform: flip ? 'translateX(-100%)' : undefined } },
    h('div', { className: 'gds-chart-tip-t' }, title),
    rows.map(function (r, i) {
      return h('div', { className: 'gds-chart-tip-r', key: i }, chartsSwatch(r.i, kind), h('span', { className: 'gds-chart-tip-n' }, r.name), h('span', { className: 'gds-chart-tip-v' }, r.value));
    }));
}

function chartsTable(label, head, rows) {
  return h('table', { className: 'gds-sr' },
    h('caption', null, label),
    h('thead', null, h('tr', null, head.map(function (c, i) { return h('th', { key: i, scope: 'col' }, c); }))),
    h('tbody', null, rows.map(function (r, i) {
      return h('tr', { key: i }, r.map(function (c, j) { return j === 0 ? h('th', { key: j, scope: 'row' }, c) : h('td', { key: j }, c); }));
    })));
}

function chartsThresholds(list, sc, horiz, x0, x1, y0, y1, fmt) {
  return (list || []).map(function (t, i) {
    var col = CHARTS_TONE[t.tone || 'danger'], p = sc(t.value), txt = t.label || fmt(t.value);
    if (horiz) {
      var end = p > x1 - txt.length * 7 - 8;
      return h('g', { key: 't' + i, className: 'gds-chart-thr' },
        h('line', { x1: p, x2: p, y1: y0, y2: y1, stroke: col, strokeDasharray: '4 3' }),
        h('text', { x: end ? p - 4 : p + 4, y: y0 - 6, textAnchor: end ? 'end' : 'start', fill: col }, txt));
    }
    var below = p < y0 + 14;
    return h('g', { key: 't' + i, className: 'gds-chart-thr' },
      h('line', { x1: x0, x2: x1, y1: p, y2: p, stroke: col, strokeDasharray: '4 3' }),
      h('text', { x: x1 - 4, y: below ? p + 13 : p - 5, textAnchor: 'end', fill: col }, txt));
  });
}

function Sparkline(p) {
  var t = useT(), locale = useLocale(p.locale);
  var ref = useRef(null), w = chartsWidth(ref);
  var data = p.data || [], height = p.height || 32, pd = 3;
  var fmt = p.format || chartsFormat(locale);
  var lo = Math.min.apply(null, data), hi = Math.max.apply(null, data);
  var span = hi - lo || 1, n = data.length;
  var px = function (i) { return pd + (n < 2 ? 0 : i * (w - pd * 2) / (n - 1)); };
  var py = function (v) { return hi === lo ? height / 2 : height - pd - (v - lo) / span * (height - pd * 2); };
  var d = data.map(function (v, i) { return (i ? 'L' : 'M') + px(i).toFixed(1) + ' ' + py(v).toFixed(1); }).join('');
  var last = data[n - 1];
  var summary = (p.label ? p.label + ': ' : '') + (n ? t('charts.sparkline', { n: n, last: fmt(last), lowest: fmt(lo), highest: fmt(hi) }) : t('charts.noData'));
  return h('span', { className: cx('gds-spark', p.className), role: 'img', 'aria-label': summary },
    h('svg', { ref: ref, className: 'gds-spark-svg', height: height, 'aria-hidden': true },
      w > 0 && n > 0 && h(React.Fragment, null,
        h('path', { d: d, className: 'gds-spark-line' }),
        p.showLast && h('rect', { x: px(n - 1) - 2.5, y: py(last) - 2.5, width: 5, height: 5, fill: 'var(--gds-ink)' }))),
    p.showLast && n > 0 && h('span', { className: 'gds-spark-val', 'aria-hidden': true }, fmt(last)));
}

function chartsKey(e, i, n) {
  var k = e.key, j = null;
  if (k === 'ArrowRight' || k === 'ArrowDown') j = Math.min(n - 1, i + 1);
  else if (k === 'ArrowLeft' || k === 'ArrowUp') j = Math.max(0, i - 1);
  else if (k === 'Home') j = 0;
  else if (k === 'End') j = n - 1;
  if (j !== null) e.preventDefault();
  return j;
}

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

function LineChart(p) {
  var t = useT();
  var ref = useRef(null), w = chartsWidth(ref), refs = useRef([]);
  var hs = useState(null), hov = hs[0], setHov = hs[1];
  var fs = useState(null), foc = fs[0], setFoc = fs[1];
  var cs = useState(false), closed = cs[0], setClosed = cs[1];
  var height = p.height || 240, locale = useLocale(p.locale);
  var series = (p.series || []).map(function (s) {
    return { name: s.name, data: s.data.filter(function (d) { return isFinite(chartsPoint(d.x)) && isFinite(d.y); }) };
  });
  var fmt = p.format || chartsFormat(locale), afmt = p.axisFormat || fmt;
  var isDate = series.length > 0 && series[0].data.length > 0 && typeof series[0].data[0].x === 'string';
  var xs = [], seen = {};
  series.forEach(function (s) { s.data.forEach(function (d) { var t = chartsPoint(d.x); if (!seen[t]) { seen[t] = true; xs.push(t); } }); });
  xs.sort(function (a, b) { return a - b; });
  var n = xs.length;
  var lookup = series.map(function (s) {
    var m = {};
    s.data.forEach(function (d) { m[chartsPoint(d.x)] = d.y; });
    return m;
  });
  var ys = [];
  series.forEach(function (s) { s.data.forEach(function (d) { ys.push(d.y); }); });
  (p.thresholds || []).forEach(function (t) { ys.push(t.value); });
  if (p.yMin != null) ys.push(p.yMin);
  if (p.yMax != null) ys.push(p.yMax);
  var mt = 10, mr = 16, mb = 26;
  var tk = chartsTicks(Math.min.apply(null, ys), Math.max.apply(null, ys), Math.max(3, Math.min(6, Math.floor((height - mt - mb) / 44) + 1)));
  var tickW = 0;
  tk.ticks.forEach(function (t) { tickW = Math.max(tickW, afmt(t).length); });
  var x0 = tickW * 7.2 + 14, x1 = w - mr, y0 = mt, y1 = height - mb;
  var xlo = xs[0], xhi = xs[n - 1], xspan = xhi - xlo || 1;
  var px = function (t) { return n < 2 ? (x0 + x1) / 2 : x0 + (t - xlo) / xspan * (x1 - x0); };
  var py = function (v) { return y1 - (v - tk.lo) / (tk.hi - tk.lo) * (y1 - y0); };
  var xfmt = p.xFormat || function (t, full) {
    if (isDate) return new Date(t).toLocaleDateString(locale, full ? { day: 'numeric', month: 'short', year: 'numeric' } : { day: 'numeric', month: 'short' });
    return Number(t).toLocaleString(locale);
  };
  var act = closed ? null : hov !== null ? hov : foc;
  var title = p.label || t('charts.line');
  var summary = t(series.length === 1 ? 'charts.lineSummary' : 'charts.lineSummaryMulti', {
    label: title, count: series.length, names: series.map(function (s) { return s.name; }).join(', '),
    n: n, from: n ? xfmt(xlo, true) : '', to: n ? xfmt(xhi, true) : ''
  });
  var tabI = foc !== null ? foc : 0;

  function onKey(e, i) {
    if (e.key === 'Escape') { setClosed(true); setHov(null); return; }
    var j = chartsKey(e, i, n);
    if (j !== null && j !== i) { setClosed(false); if (refs.current[j]) refs.current[j].focus(); }
  }

  var body = null;
  if (w > 0 && n > 0) {
    var xt;
    if (isDate) {
      xt = chartsDateTicks(xlo, xhi, Math.max(2, Math.floor((x1 - x0) / 88)), locale);
    } else {
      var t2 = chartsTicks(xlo, xhi, Math.max(2, Math.min(8, Math.floor((x1 - x0) / 72))));
      xt = t2.ticks.filter(function (t) { return t >= xlo && t <= xhi; }).map(function (t) { return { t: t, label: xfmt(t) }; });
    }
    var grid = tk.ticks.map(function (t) {
      var q = py(t);
      return h('g', { key: 'g' + t }, h('line', { x1: x0, x2: x1, y1: q, y2: q, className: 'gds-chart-grid' }), h('text', { x: x0 - 8, y: q + 4, textAnchor: 'end', className: 'gds-chart-tick' }, afmt(t)));
    });
    var xl = xt.map(function (t, i) {
      var q = px(t.t), anchor = i === 0 && q - t.label.length * 3.6 < x0 - 8 ? 'start' : q + t.label.length * 3.6 > w + 8 ? 'end' : 'middle';
      return h('text', { key: 'x' + i, x: q, y: y1 + 16, textAnchor: anchor, className: 'gds-chart-tick' }, t.label);
    });
    var many = n > 16;
    var lines = series.map(function (s, si) {
      var st = chartsStyle(si);
      var pts = s.data.slice().sort(function (a, b) { return chartsPoint(a.x) - chartsPoint(b.x); });
      var d = pts.map(function (q, i) { return (i ? 'L' : 'M') + px(chartsPoint(q.x)).toFixed(1) + ' ' + py(q.y).toFixed(1); }).join('');
      return h('g', { key: 's' + si },
        h('path', { d: d, className: 'gds-chart-line', stroke: st.c, strokeDasharray: st.d || undefined }),
        !many && pts.map(function (q, i) { return h('rect', { key: i, x: px(chartsPoint(q.x)) - 2, y: py(q.y) - 2, width: 4, height: 4, fill: st.c }); }));
    });
    var cross = act !== null && h('g', { key: 'cross' },
      h('line', { x1: px(xs[act]), x2: px(xs[act]), y1: y0, y2: y1, className: 'gds-chart-cross' }),
      series.map(function (s, si) {
        var v = lookup[si][xs[act]];
        return v == null ? null : h('rect', { key: si, x: px(xs[act]) - 4, y: py(v) - 4, width: 8, height: 8, fill: 'var(--gds-bg)', stroke: chartsStyle(si).c, strokeWidth: 2 });
      }));
    var svg = h('svg', { className: 'gds-chart-svg', width: w, height: height, role: 'img', 'aria-label': summary },
      grid, xl,
      h('line', { x1: x0, x2: x1, y1: y1, y2: y1, className: 'gds-chart-axis' }),
      chartsThresholds(p.thresholds, py, false, x0, x1, y0, y1, fmt),
      lines, cross);
    var tip = null;
    if (act !== null) {
      var rows = series.map(function (s, si) {
        var v = lookup[si][xs[act]];
        return { i: si, name: s.name, value: v == null ? '-' : fmt(v) };
      });
      tip = chartsTip(xfmt(xs[act], true), rows, px(xs[act]), y0, w, 'line');
    }
    var bw = n < 2 ? x1 - x0 : (x1 - x0) / (n - 1);
    body = h(React.Fragment, null, svg,
      h('div', { className: 'gds-chart-hit', role: 'group', 'aria-label': t('charts.linePoints', { label: title }), onPointerLeave: function (e) { if (e.pointerType === 'mouse') setHov(null); } },
        xs.map(function (t, i) {
          var left = Math.max(x0 - 4, px(t) - bw / 2), right = Math.min(x1 + 4, px(t) + bw / 2);
          return h('div', {
            key: i, ref: function (el) { refs.current[i] = el; },
            className: 'gds-chart-focus gds-chart-focus--col', role: 'img', tabIndex: i === tabI ? 0 : -1,
            'aria-label': xfmt(t, true) + ': ' + series.map(function (s, si) { var v = lookup[si][t]; return s.name + ' ' + (v == null ? '-' : fmt(v)); }).join(', '),
            style: { left: left, top: y0, width: right - left, height: y1 - y0 },
            onPointerMove: function () { setClosed(false); setHov(i); },
            onPointerDown: function () { setClosed(false); setHov(i); },
            onFocus: function () { setClosed(false); setFoc(i); },
            onBlur: function () { setFoc(null); },
            onKeyDown: function (e) { onKey(e, i); }
          });
        })),
      tip);
  }

  var head = [t('charts.point')].concat(series.map(function (s) { return s.name; }));
  return h('div', { className: cx('gds-chart', p.className) },
    series.length > 1 && chartsLegend(series, 'line'),
    h('div', { ref: ref, className: 'gds-chart-plot', style: { height: height } }, body),
    chartsTable(title, head, xs.map(function (t, i) {
      return [xfmt(t, true)].concat(series.map(function (s, si) { var v = lookup[si][t]; return v == null ? '-' : fmt(v); }));
    })));
}
