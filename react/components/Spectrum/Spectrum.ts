import { audioBands, audioClamp, audioDb, audioVisible } from '../../../core/lib/audio';
import { cx } from '../../../core/lib/utils';
import { useT } from '../../shared/i18n';
import { h, useEffect, useRef, useState } from '../../shared/react';
import type { CSSProperties, ReactElement, ReactNode } from 'react';

export interface SpectrumProps {
  bins?: number[];
  analyser?: AnalyserNode;
  sampleRate?: number;
  mode?: 'bars' | 'line';
  min?: number;
  max?: number;
  fMin?: number;
  fMax?: number;
  bands?: number;
  height?: number;
  label?: string;
  className?: string;
}

function Spectrum(p: SpectrumProps): ReactElement {
  const t = useT();
  const min = p.min != null ? p.min : -80, max = p.max != null ? p.max : 0;
  const line = p.mode === 'line';
  const [live, setLive] = useState<{ bins: number[]; rate: number } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const an = p.analyser;
  useEffect(() => {
    if (!an) { setLive(null); return; }
    const buf = new Float32Array(an.frequencyBinCount);
    let raf = 0;
    function frame() {
      an!.getFloatFrequencyData(buf);
      setLive({ bins: Array.from(buf), rate: an!.context.sampleRate });
      raf = requestAnimationFrame(frame);
    }
    const stop = audioVisible(root.current!, (on) => {
      if (on && !raf) raf = requestAnimationFrame(frame);
      if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
    });
    return () => { stop(); cancelAnimationFrame(raf); };
  }, [an]);

  const bins = live ? live.bins : p.bins || [], rate = live ? live.rate : p.sampleRate || 48000;
  const fmin = p.fMin || 20, fmax = Math.min(p.fMax || 20000, rate / 2);
  const n = p.bands || (line ? 120 : 48);
  const vals = bins.length > 1 ? audioBands(bins, rate, n, fmin, fmax, min) : [];
  const span = Math.log(fmax / fmin);
  const px = (f: number) => Math.log(f / fmin) / span;
  const fr = (v: number) => audioClamp((v - min) / (max - min), 0, 1);
  let hi = 0;
  vals.forEach((v, i) => { if (v > vals[hi]) hi = i; });
  const peakF = vals.length ? fmin * Math.pow(fmax / fmin, (hi + 0.5) / n) : 0;
  const summary = vals.length && vals[hi] > min ? t('spectrum.peak', { freq: peakF >= 1000 ? (peakF / 1000).toFixed(1) + ' kHz' : Math.round(peakF) + ' Hz', level: audioDb(vals[hi], min - 1) }) : t('spectrum.none');
  const freqs = [100, 1000, 10000].filter((f) => f > fmin && f < fmax);
  const rows: number[] = [];
  for (let d = max; d >= min; d -= 20) rows.push(d);

  let shape: ReactNode;
  if (line) {
    shape = vals.length ? h('polyline', {
      className: 'gds-spec-line', fill: 'none',
      points: vals.map((v, i) => ((i + 0.5) / n * 1000).toFixed(1) + ',' + ((1 - fr(v)) * 100).toFixed(2)).join(' ')
    }) : null;
  } else {
    shape = vals.map((v, i) => {
      const f = fr(v) * 100;
      return h('rect', { key: i, className: 'gds-spec-bar', x: (i * 1000 / n + 0.75).toFixed(2), width: (1000 / n - 1.5).toFixed(2), y: (100 - f).toFixed(2), height: f.toFixed(2) });
    });
  }
  const style: CSSProperties & Record<`--${string}`, string | number> = { '--h': (p.height || 160) + 'px' };

  return h('div', {
    ref: root, role: 'img', 'aria-label': t('spectrum.summary', { label: p.label || t('spectrum.label'), summary: summary }),
    className: cx('gds-spec', p.className), style: style
  },
    h('div', { className: 'gds-spec-y', 'aria-hidden': true }, rows.map((d) => {
      return h('span', { key: d, style: { top: (1 - fr(d)) * 100 + '%' } }, d);
    })),
    h('div', { className: 'gds-spec-plot', 'aria-hidden': true },
      h('svg', { viewBox: '0 0 1000 100', preserveAspectRatio: 'none', focusable: 'false' },
        rows.map((d) => h('line', { key: 'y' + d, className: 'gds-spec-grid', x1: 0, x2: 1000, y1: (1 - fr(d)) * 100, y2: (1 - fr(d)) * 100 })),
        freqs.map((f) => h('line', { key: 'x' + f, className: 'gds-spec-grid', x1: px(f) * 1000, x2: px(f) * 1000, y1: 0, y2: 100 })),
        shape)),
    h('div', { className: 'gds-spec-x', 'aria-hidden': true }, freqs.map((f) => {
      return h('span', { key: f, style: { left: px(f) * 100 + '%' } }, f >= 1000 ? f / 1000 + 'k' : f);
    })));
}

export { Spectrum };
