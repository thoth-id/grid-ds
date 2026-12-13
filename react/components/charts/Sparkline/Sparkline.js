// @exports Sparkline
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
