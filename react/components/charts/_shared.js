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

function chartsKey(e, i, n) {
  var k = e.key, j = null;
  if (k === 'ArrowRight' || k === 'ArrowDown') j = Math.min(n - 1, i + 1);
  else if (k === 'ArrowLeft' || k === 'ArrowUp') j = Math.max(0, i - 1);
  else if (k === 'Home') j = 0;
  else if (k === 'End') j = n - 1;
  if (j !== null) e.preventDefault();
  return j;
}
