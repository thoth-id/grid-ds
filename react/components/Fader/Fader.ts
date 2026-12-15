import { audioClamp, audioDb, audioFromFrac, audioKey, audioSnap, audioStops, audioToFrac } from '../../../core/lib/audio';
import { cx } from '../../../core/lib/utils';
import { Meter } from '../Meter/Meter';
import type { MeterProps, MeterValue } from '../Meter/Meter';
import { useControlled } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { h, useRef } from '../../shared/react';
import type { CSSProperties, PointerEvent, ReactElement, ReactNode } from 'react';

type Vars = CSSProperties & Record<`--${string}`, string | number>;

export interface FaderProps {
  unit?: 'db' | 'percent';
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  ticks?: number[];
  orientation?: 'vertical' | 'horizontal';
  length?: number;
  label?: string;
  meter?: MeterValue;
  meterProps?: Partial<Omit<MeterProps, 'value' | 'orientation' | 'length'>>;
  format?: (value: number) => ReactNode;
  showValue?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
}

interface FaderDrag { at: number; fr: number }

function Fader(p: FaderProps): ReactElement {
  const t = useT();
  const vert = p.orientation !== 'horizontal';
  const pct = p.unit === 'percent';
  const min = p.min == null ? (pct ? 0 : -60) : p.min, max = p.max == null ? (pct ? 100 : 6) : p.max, step = p.step || (pct ? 1 : 0.5);
  const def = p.defaultValue != null ? p.defaultValue : audioClamp(0, min, max);
  const [value, setValue] = useControlled(p.value, def);
  const stops = audioStops(min, max, p.ticks || (pct ? [0, 25, 50, 75, 100] : [0, -6, -12, -24, -40]));
  const len = p.length || (vert ? 200 : 240);
  const track = useRef<HTMLDivElement>(null), drag = useRef<FaderDrag | null>(null);
  const fmt = p.format || ((v: number) => pct ? v + '%' : audioDb(v, min));

  function commit(v: number) {
    v = audioSnap(v, min, max, step);
    if (v === value) return;
    setValue(v);
    if (p.onChange) p.onChange(v);
  }
  function at(e: PointerEvent<HTMLDivElement>) {
    const r = track.current!.getBoundingClientRect();
    return vert ? 1 - (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width;
  }
  const fr = audioToFrac(value, stops);
  const meter = p.meter != null && h(Meter, { unit: 'db', orientation: vert ? 'vertical' : 'horizontal', length: len, label: t('fader.level', { label: p.label || t('fader.label') }), ...p.meterProps, value: p.meter });
  const bodyStyle: Vars = { '--len': len + 'px' };
  const trackStyle: Vars = { '--p': fr * 100 + '%' };

  return h('div', { className: cx('gds-fader', vert ? 'gds-fader--v' : 'gds-fader--h', p.disabled && 'is-disabled', p.className) },
    h('div', { className: 'gds-fader-body', style: bodyStyle },
      h('div', { className: 'gds-fader-scale', 'aria-hidden': true }, stops.map((t, i) => {
        const tickStyle: Vars = { '--p': audioToFrac(t, stops) * 100 + '%' };
        return h('span', { key: i, className: cx('gds-fader-tick', !pct && t === 0 && 'is-zero'), style: tickStyle },
          h('span', null, pct ? t + '%' : t <= min ? '-inf' : t > 0 ? '+' + t : String(t)), h('i'));
      })),
      h('div', {
        ref: track, role: 'slider', tabIndex: p.disabled ? -1 : 0, className: 'gds-fader-track',
        id: p.id, 'aria-label': p.label || t('fader.volume'), 'aria-orientation': vert ? 'vertical' : 'horizontal',
        'aria-valuemin': min, 'aria-valuemax': max, 'aria-valuenow': value, 'aria-valuetext': String(fmt(value)),
        'aria-disabled': p.disabled || undefined,
        style: trackStyle,
        onPointerDown: (e) => {
          if (p.disabled || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          const onCap = e.target instanceof Element && e.target.classList.contains('gds-fader-cap');
          const d = { at: at(e), fr: onCap ? fr : at(e) };
          drag.current = d;
          if (!onCap) commit(audioFromFrac(d.fr, stops));
        },
        onPointerMove: (e) => {
          const d = drag.current;
          if (!d) return;
          const a = at(e);
          d.fr = audioClamp(d.fr + (a - d.at) * (e.shiftKey ? 0.1 : 1), 0, 1);
          d.at = a;
          commit(audioFromFrac(d.fr, stops));
        },
        onPointerUp: () => { drag.current = null; },
        onPointerCancel: () => { drag.current = null; },
        onKeyDown: (e) => {
          if (p.disabled) return;
          const v = audioKey(e, value, min, max, step);
          if (v == null) return;
          e.preventDefault();
          commit(v);
        },
        onDoubleClick: () => { if (!p.disabled) commit(def); }
      }, h('span', { className: 'gds-fader-cap' })),
      meter),
    p.showValue !== false && h('output', { className: 'gds-fader-val' }, fmt(value)));
}

export { Fader };
