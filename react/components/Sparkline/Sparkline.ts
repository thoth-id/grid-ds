import { chartsFormat } from '../../../core/lib/charts';
import { cx } from '../../../core/lib/utils';
import { chartsWidth } from '../../shared/charts';
import { useLocale, useT } from '../../shared/i18n';
import { React, h, useRef } from '../../shared/react';
import type { ReactElement } from 'react';

export type ChartTone = 'danger' | 'warning' | 'success';

export interface SparklineProps {
  data: number[];
  height?: number;
  showLast?: boolean;
  format?: (value: number) => string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  label?: string;
  className?: string;
}

function Sparkline(p: SparklineProps): ReactElement {
  const t = useT(), locale = useLocale(p.locale);
  const ref = useRef<SVGSVGElement>(null), w = chartsWidth(ref);
  const data = p.data || [], height = p.height || 32, pd = 3;
  const fmt = p.format || chartsFormat(locale);
  const lo = Math.min(...data), hi = Math.max(...data);
  const span = hi - lo || 1, n = data.length;
  const px = function (i: number) { return pd + (n < 2 ? 0 : i * (w - pd * 2) / (n - 1)); };
  const py = function (v: number) { return hi === lo ? height / 2 : height - pd - (v - lo) / span * (height - pd * 2); };
  const d = data.map(function (v, i) { return (i ? 'L' : 'M') + px(i).toFixed(1) + ' ' + py(v).toFixed(1); }).join('');
  const last = data[n - 1];
  const summary = (p.label ? p.label + ': ' : '') + (n ? t('charts.sparkline', { n: n, last: fmt(last), lowest: fmt(lo), highest: fmt(hi) }) : t('charts.noData'));
  return h('span', { className: cx('gds-spark', p.className), role: 'img', 'aria-label': summary },
    h('svg', { ref: ref, className: 'gds-spark-svg', height: height, 'aria-hidden': true },
      w > 0 && n > 0 && h(React.Fragment, null,
        h('path', { d: d, className: 'gds-spark-line' }),
        p.showLast && h('rect', { x: px(n - 1) - 2.5, y: py(last) - 2.5, width: 5, height: 5, fill: 'var(--gds-ink)' }))),
    p.showLast && n > 0 && h('span', { className: 'gds-spark-val', 'aria-hidden': true }, fmt(last)));
}

export { Sparkline };
