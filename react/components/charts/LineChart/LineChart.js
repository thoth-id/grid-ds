// @exports LineChart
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
