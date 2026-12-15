import { audioClamp, audioDb } from '../../../core/lib/audio';
import { cx } from '../../../core/lib/utils';
import { useT } from '../../shared/i18n';
import { h, useEffect, useRef, useState } from '../../shared/react';
import type { CSSProperties, ReactElement } from 'react';

export type MeterValue = number | [number, number];

export interface MeterProps {
  value: MeterValue;
  unit?: 'db' | 'linear';
  min?: number;
  max?: number;
  orientation?: 'vertical' | 'horizontal';
  segments?: number;
  length?: number;
  thickness?: number;
  warnAt?: number;
  clipAt?: number;
  peak?: boolean;
  peakHold?: number;
  peakDecay?: number;
  peakStyle?: 'cell' | 'tick';
  clip?: boolean;
  onClipReset?: () => void;
  labels?: boolean;
  label?: string;
  className?: string;
}

interface PeakState {
  v: number[];
  t: number[];
  last: number;
  raf: number;
  fracs: number[];
  n: number;
  hold: number;
  decay: number;
  tick: boolean;
  set: ((u: (old: number[]) => number[]) => void) | null;
}

function Meter(p: MeterProps): ReactElement {
  const t = useT();
  const db = p.unit !== 'linear';
  const min = p.min != null ? p.min : db ? -60 : 0, max = p.max != null ? p.max : db ? 0 : 1;
  const vert = p.orientation !== 'horizontal';
  const n = p.segments || (vert ? 24 : 32);
  const vals = Array.isArray(p.value) ? p.value : [p.value == null ? min : p.value];
  const fmt = (v: number) => db ? audioDb(v, min) : v.toFixed(2);
  const frac = (v: number) => audioClamp((v - min) / (max - min), 0, 1);
  const fracs = vals.map(frac);
  const warn = frac(p.warnAt != null ? p.warnAt : db ? -12 : 0.7), clip = frac(p.clipAt != null ? p.clipAt : db ? -3 : 0.92);
  const peakOn = p.peak !== false, tick = p.peakStyle === 'tick';
  const [clipped, setClipped] = useState(false);
  const [peaks, setPeaks] = useState<number[]>([]);
  const pk = useRef<PeakState>({ v: [], t: [], last: 0, raf: 0, fracs: fracs, n: n, hold: 0, decay: 0, tick: false, set: null });
  const key = fracs.join(',');
  pk.current.fracs = fracs; pk.current.n = n; pk.current.set = setPeaks;
  pk.current.hold = p.peakHold != null ? p.peakHold : tick ? 1500 : 1200;
  pk.current.tick = tick;
  pk.current.decay = p.peakDecay != null ? p.peakDecay : 0.5;

  useEffect(() => {
    if (!peakOn) return;
    const s = pk.current, now = performance.now();
    fracs.forEach((f, i) => {
      if (s.v[i] == null || f >= s.v[i]) { s.v[i] = f; s.t[i] = now; }
    });
    if (s.raf) return;
    s.last = now;
    function tick(t: number) {
      const dt = (t - s.last) / 1000, idx: number[] = [];
      let busy = false;
      s.last = t;
      s.fracs.forEach((f, i) => {
        if (s.v[i] > f) {
          busy = true;
          if (t - s.t[i] > s.hold) s.v[i] = Math.max(f, s.v[i] - s.decay * dt);
        }
        const cell = Math.ceil(s.v[i] * s.n - 1e-9) - 1;
        if (s.tick) idx.push(s.v[i] > f + 0.004 ? Math.round(s.v[i] * 1000) / 1000 : -1);
        else idx.push(s.v[i] > f && cell >= Math.ceil(f * s.n - 1e-9) ? cell : -1);
      });
      if (s.set) s.set((old) => old.join() === idx.join() ? old : idx);
      s.raf = busy ? requestAnimationFrame(tick) : 0;
    }
    s.raf = requestAnimationFrame(tick);
  }, [key, peakOn, tick]);
  useEffect(() => () => { cancelAnimationFrame(pk.current.raf); pk.current.raf = 0; }, []);

  const top = Math.max(...vals);
  const hit = p.clip && top >= max - (max - min) * 0.002;
  useEffect(() => { if (hit && !clipped) setClipped(true); }, [hit, clipped]);
  const names = vals.length > 1 ? [t('audio.left'), t('audio.right')] : [];
  const text = vals.map((v, i) => (names[i] ? names[i] + ' ' : '') + fmt(v)).join(', ');
  const style: CSSProperties & Record<`--${string}`, string | number> = { '--len': (p.length || (vert ? 160 : 200)) + 'px', '--th': (p.thickness || 10) + 'px' };
  const meter = h('div', {
    role: 'meter', className: cx('gds-meter', vert ? 'gds-meter--v' : 'gds-meter--h', p.className),
    'aria-label': p.label || t('meter.label'), 'aria-valuemin': min, 'aria-valuemax': max,
    'aria-valuenow': Math.round(audioClamp(top, min, max) * 100) / 100, 'aria-valuetext': text,
    style: style
  }, vals.map((v, c) => {
    const lit = Math.ceil(fracs[c] * n - 1e-9), cells: ReactElement[] = [];
    for (let i = 0; i < n; i++) {
      const up = (i + 1) / n;
      cells.push(h('i', {
        key: i,
        className: cx(up > clip + 1e-9 ? 'is-clip' : up > warn + 1e-9 ? 'is-warn' : null, i < lit && 'is-on', peakOn && !tick && peaks[c] === i && 'is-peak')
      }));
    }
    const tickStyle: CSSProperties & Record<`--${string}`, string | number> = { '--pk': peaks[c] };
    return h('div', { key: c, className: 'gds-meter-c', 'aria-hidden': true },
      p.labels && names[c] && h('span', { className: 'gds-meter-lab' }, names[c]),
      h('span', { className: 'gds-meter-ch' }, cells,
        peakOn && tick && peaks[c] >= 0 && h('b', { className: 'gds-meter-tick', style: tickStyle })));
  }));
  if (!p.clip) return meter;
  return h('div', { className: cx('gds-meter-wrap', vert ? 'is-v' : 'is-h') }, meter,
    h('button', {
      type: 'button', className: cx('gds-meter-clip', clipped && 'is-on'),
      'aria-label': t(clipped ? 'meter.clipped' : 'meter.clip', { label: p.label || t('meter.label') }),
      onClick: () => { setClipped(false); if (p.onClipReset) p.onClipReset(); }
    }));
}

export { Meter };
