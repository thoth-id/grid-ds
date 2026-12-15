import { CHARTS_TONE, chartsStyle } from '../../core/lib/charts';
import { h, useEffect, useState } from './react';
import type { ReactElement, ReactNode } from 'react';

export interface ChartThreshold {
  value: number;
  label?: string;
  tone?: 'danger' | 'warning' | 'success';
}

export type ChartKind = 'bar' | 'line';

export interface ChartTipRow {
  i: number;
  name: string;
  value: ReactNode;
}

function chartsWidth(ref: { current: Element | null }): number {
  const st = useState(0);
  useEffect(function () {
    const el = ref.current;
    if (!el) return;
    function measure() { if (el) st[1](Math.round(el.getBoundingClientRect().width)); }
    measure();
    if (window.ResizeObserver) {
      const ro = new window.ResizeObserver(measure);
      ro.observe(el);
      return function () { ro.disconnect(); };
    }
    window.addEventListener('resize', measure);
    return function () { window.removeEventListener('resize', measure); };
  }, []);
  return st[0];
}

function chartsSwatch(i: number, kind: ChartKind): ReactElement {
  const s = chartsStyle(i);
  return kind === 'bar'
    ? h('svg', { width: 8, height: 8, 'aria-hidden': true, className: 'gds-chart-sw' }, h('rect', { width: 8, height: 8, fill: s.c }))
    : h('svg', { width: 16, height: 8, 'aria-hidden': true, className: 'gds-chart-sw' }, h('line', { x1: 0, x2: 16, y1: 4, y2: 4, stroke: s.c, strokeWidth: 2, strokeDasharray: s.d || undefined }));
}

function chartsLegend(series: { name: string }[], kind: ChartKind): ReactElement {
  return h('ul', { className: 'gds-chart-legend' }, series.map(function (s, i) {
    return h('li', { key: i }, chartsSwatch(i, kind), s.name);
  }));
}

function chartsTip(title: string, rows: ChartTipRow[], x: number, y: number, w: number, kind: ChartKind): ReactElement {
  const flip = x > w / 2;
  return h('div', { className: 'gds-chart-tip', 'aria-hidden': true, style: { left: flip ? x - 10 : x + 10, top: Math.max(0, y), transform: flip ? 'translateX(-100%)' : undefined } },
    h('div', { className: 'gds-chart-tip-t' }, title),
    rows.map(function (r, i) {
      return h('div', { className: 'gds-chart-tip-r', key: i }, chartsSwatch(r.i, kind), h('span', { className: 'gds-chart-tip-n' }, r.name), h('span', { className: 'gds-chart-tip-v' }, r.value));
    }));
}

function chartsTable(label: string, head: ReactNode[], rows: ReactNode[][]): ReactElement {
  return h('table', { className: 'gds-sr' },
    h('caption', null, label),
    h('thead', null, h('tr', null, head.map(function (c, i) { return h('th', { key: i, scope: 'col' }, c); }))),
    h('tbody', null, rows.map(function (r, i) {
      return h('tr', { key: i }, r.map(function (c, j) { return j === 0 ? h('th', { key: j, scope: 'row' }, c) : h('td', { key: j }, c); }));
    })));
}

function chartsThresholds(list: ChartThreshold[] | undefined, sc: (v: number) => number, horiz: boolean, x0: number, x1: number, y0: number, y1: number, fmt: (v: number) => string): ReactElement[] {
  return (list || []).map(function (t, i) {
    const col = CHARTS_TONE[t.tone || 'danger'], p = sc(t.value), txt = t.label || fmt(t.value);
    if (horiz) {
      const end = p > x1 - txt.length * 7 - 8;
      return h('g', { key: 't' + i, className: 'gds-chart-thr' },
        h('line', { x1: p, x2: p, y1: y0, y2: y1, stroke: col, strokeDasharray: '4 3' }),
        h('text', { x: end ? p - 4 : p + 4, y: y0 - 6, textAnchor: end ? 'end' : 'start', fill: col }, txt));
    }
    const below = p < y0 + 14;
    return h('g', { key: 't' + i, className: 'gds-chart-thr' },
      h('line', { x1: x0, x2: x1, y1: p, y2: p, stroke: col, strokeDasharray: '4 3' }),
      h('text', { x: x1 - 4, y: below ? p + 13 : p - 5, textAnchor: 'end', fill: col }, txt));
  });
}

export { chartsLegend, chartsTable, chartsThresholds, chartsTip, chartsWidth };
