import { chartsDateTicks, chartsFormat, chartsKey, chartsPoint, chartsStyle, chartsTicks } from '../../../core/lib/charts';
import { cx } from '../../../core/lib/utils';
import { chartsLegend, chartsTable, chartsThresholds, chartsTip, chartsWidth } from '../../shared/charts';
import { useLocale, useT } from '../../shared/i18n';
import { React, h, useRef, useState } from '../../shared/react';
import type { ChartThreshold } from '../../shared/charts';
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent, ReactElement, ReactNode } from 'react';

export interface LinePoint {
  x: number | string;
  y: number;
}

export interface LineSeries {
  name: string;
  data: LinePoint[];
}

export interface LineChartProps {
  series: LineSeries[];
  height?: number;
  format?: (value: number) => string;
  axisFormat?: (value: number) => string;
  xFormat?: (x: number, full?: boolean) => string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  yMin?: number;
  yMax?: number;
  thresholds?: ChartThreshold[];
  label?: string;
  className?: string;
}

function LineChart(p: LineChartProps): ReactElement {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null), w = chartsWidth(ref), refs = useRef<(HTMLDivElement | null)[]>([]);
  const hs = useState<number | null>(null), hov = hs[0], setHov = hs[1];
  const fs = useState<number | null>(null), foc = fs[0], setFoc = fs[1];
  const cs = useState(false), closed = cs[0], setClosed = cs[1];
  const height = p.height || 240, locale = useLocale(p.locale);
  const series = (p.series || []).map(function (s) {
    return { name: s.name, data: s.data.filter(function (d) { return isFinite(chartsPoint(d.x)) && isFinite(d.y); }) };
  });
  const fmt = p.format || chartsFormat(locale), afmt = p.axisFormat || fmt;
  const isDate = series.length > 0 && series[0].data.length > 0 && typeof series[0].data[0].x === 'string';
  const xs: number[] = [], seen: Record<number, boolean> = {};
  series.forEach(function (s) { s.data.forEach(function (d) { const t = chartsPoint(d.x); if (!seen[t]) { seen[t] = true; xs.push(t); } }); });
  xs.sort(function (a, b) { return a - b; });
  const n = xs.length;
  const lookup = series.map(function (s) {
    const m: Record<number, number> = {};
    s.data.forEach(function (d) { m[chartsPoint(d.x)] = d.y; });
    return m;
  });
  const ys: number[] = [];
  series.forEach(function (s) { s.data.forEach(function (d) { ys.push(d.y); }); });
  (p.thresholds || []).forEach(function (t) { ys.push(t.value); });
  if (p.yMin != null) ys.push(p.yMin);
  if (p.yMax != null) ys.push(p.yMax);
  const mt = 10, mr = 16, mb = 26;
  const tk = chartsTicks(Math.min(...ys), Math.max(...ys), Math.max(3, Math.min(6, Math.floor((height - mt - mb) / 44) + 1)));
  let tickW = 0;
  tk.ticks.forEach(function (t) { tickW = Math.max(tickW, afmt(t).length); });
  const x0 = tickW * 7.2 + 14, x1 = w - mr, y0 = mt, y1 = height - mb;
  const xlo = xs[0], xhi = xs[n - 1], xspan = xhi - xlo || 1;
  const px = function (t: number) { return n < 2 ? (x0 + x1) / 2 : x0 + (t - xlo) / xspan * (x1 - x0); };
  const py = function (v: number) { return y1 - (v - tk.lo) / (tk.hi - tk.lo) * (y1 - y0); };
  const xfmt = p.xFormat || function (t: number, full?: boolean) {
    if (isDate) return new Date(t).toLocaleDateString(locale, full ? { day: 'numeric', month: 'short', year: 'numeric' } : { day: 'numeric', month: 'short' });
    return Number(t).toLocaleString(locale);
  };
  const act = closed ? null : hov !== null ? hov : foc;
  const title = p.label || t('charts.line');
  const summary = t(series.length === 1 ? 'charts.lineSummary' : 'charts.lineSummaryMulti', {
    label: title, count: series.length, names: series.map(function (s) { return s.name; }).join(', '),
    n: n, from: n ? xfmt(xlo, true) : '', to: n ? xfmt(xhi, true) : ''
  });
  const tabI = foc !== null ? foc : 0;

  function onKey(e: ReactKeyboardEvent<HTMLDivElement>, i: number) {
    if (e.key === 'Escape') { setClosed(true); setHov(null); return; }
    const j = chartsKey(e, i, n);
    if (j !== null && j !== i) { setClosed(false); if (refs.current[j]) refs.current[j].focus(); }
  }

  let body: ReactNode = null;
  if (w > 0 && n > 0) {
    let xt: { t: number; label: string }[];
    if (isDate) {
      xt = chartsDateTicks(xlo, xhi, Math.max(2, Math.floor((x1 - x0) / 88)), locale);
    } else {
      const t2 = chartsTicks(xlo, xhi, Math.max(2, Math.min(8, Math.floor((x1 - x0) / 72))));
      xt = t2.ticks.filter(function (t) { return t >= xlo && t <= xhi; }).map(function (t) { return { t: t, label: xfmt(t) }; });
    }
    const grid = tk.ticks.map(function (t) {
      const q = py(t);
      return h('g', { key: 'g' + t }, h('line', { x1: x0, x2: x1, y1: q, y2: q, className: 'gds-chart-grid' }), h('text', { x: x0 - 8, y: q + 4, textAnchor: 'end', className: 'gds-chart-tick' }, afmt(t)));
    });
    const xl = xt.map(function (t, i) {
      const q = px(t.t), anchor = i === 0 && q - t.label.length * 3.6 < x0 - 8 ? 'start' : q + t.label.length * 3.6 > w + 8 ? 'end' : 'middle';
      return h('text', { key: 'x' + i, x: q, y: y1 + 16, textAnchor: anchor, className: 'gds-chart-tick' }, t.label);
    });
    const many = n > 16;
    const lines = series.map(function (s, si) {
      const st = chartsStyle(si);
      const pts = s.data.slice().sort(function (a, b) { return chartsPoint(a.x) - chartsPoint(b.x); });
      const d = pts.map(function (q, i) { return (i ? 'L' : 'M') + px(chartsPoint(q.x)).toFixed(1) + ' ' + py(q.y).toFixed(1); }).join('');
      return h('g', { key: 's' + si },
        h('path', { d: d, className: 'gds-chart-line', stroke: st.c, strokeDasharray: st.d || undefined }),
        !many && pts.map(function (q, i) { return h('rect', { key: i, x: px(chartsPoint(q.x)) - 2, y: py(q.y) - 2, width: 4, height: 4, fill: st.c }); }));
    });
    const cross = act !== null && h('g', { key: 'cross' },
      h('line', { x1: px(xs[act]), x2: px(xs[act]), y1: y0, y2: y1, className: 'gds-chart-cross' }),
      series.map(function (s, si) {
        const v = lookup[si][xs[act]];
        return v == null ? null : h('rect', { key: si, x: px(xs[act]) - 4, y: py(v) - 4, width: 8, height: 8, fill: 'var(--gds-bg)', stroke: chartsStyle(si).c, strokeWidth: 2 });
      }));
    const svg = h('svg', { className: 'gds-chart-svg', width: w, height: height, role: 'img', 'aria-label': summary },
      grid, xl,
      h('line', { x1: x0, x2: x1, y1: y1, y2: y1, className: 'gds-chart-axis' }),
      chartsThresholds(p.thresholds, py, false, x0, x1, y0, y1, fmt),
      lines, cross);
    let tip: ReactElement | null = null;
    if (act !== null) {
      const rows = series.map(function (s, si) {
        const v = lookup[si][xs[act]];
        return { i: si, name: s.name, value: v == null ? '-' : fmt(v) };
      });
      tip = chartsTip(xfmt(xs[act], true), rows, px(xs[act]), y0, w, 'line');
    }
    const bw = n < 2 ? x1 - x0 : (x1 - x0) / (n - 1);
    body = h(React.Fragment, null, svg,
      h('div', { className: 'gds-chart-hit', role: 'group', 'aria-label': t('charts.linePoints', { label: title }), onPointerLeave: function (e: ReactPointerEvent<HTMLDivElement>) { if (e.pointerType === 'mouse') setHov(null); } },
        xs.map(function (t, i) {
          const left = Math.max(x0 - 4, px(t) - bw / 2), right = Math.min(x1 + 4, px(t) + bw / 2);
          return h('div', {
            key: i, ref: function (el: HTMLDivElement | null) { refs.current[i] = el; },
            className: 'gds-chart-focus gds-chart-focus--col', role: 'img', tabIndex: i === tabI ? 0 : -1,
            'aria-label': xfmt(t, true) + ': ' + series.map(function (s, si) { const v = lookup[si][t]; return s.name + ' ' + (v == null ? '-' : fmt(v)); }).join(', '),
            style: { left: left, top: y0, width: right - left, height: y1 - y0 },
            onPointerMove: function () { setClosed(false); setHov(i); },
            onPointerDown: function () { setClosed(false); setHov(i); },
            onFocus: function () { setClosed(false); setFoc(i); },
            onBlur: function () { setFoc(null); },
            onKeyDown: function (e: ReactKeyboardEvent<HTMLDivElement>) { onKey(e, i); }
          });
        })),
      tip);
  }

  const head = [t('charts.point')].concat(series.map(function (s) { return s.name; }));
  return h('div', { className: cx('gds-chart', p.className) },
    series.length > 1 && chartsLegend(series, 'line'),
    h('div', { ref: ref, className: 'gds-chart-plot', style: { height: height } }, body),
    chartsTable(title, head, xs.map(function (t, i) {
      return [xfmt(t, true)].concat(series.map(function (s, si) { const v = lookup[si][t]; return v == null ? '-' : fmt(v); }));
    })));
}

export { LineChart };
