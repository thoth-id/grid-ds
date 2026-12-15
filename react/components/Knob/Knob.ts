import { audioClamp, audioKey, audioSnap } from '../../../core/lib/audio';
import { cx } from '../../../core/lib/utils';
import { useControlled } from '../../shared/hooks';
import { h, useEffect, useRef, useState } from '../../shared/react';
import type { ReactElement, ReactNode } from 'react';

export interface KnobProps {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  bipolar?: boolean;
  layout?: 'stack' | 'inline';
  label?: string;
  'aria-label'?: string;
  format?: (value: number) => ReactNode;
  showValue?: boolean;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  id?: string;
  className?: string;
}

function Knob(p: KnobProps): ReactElement {
  const min = p.min == null ? 0 : p.min, max = p.max == null ? 100 : p.max, step = p.step || 1;
  const bipolar = !!p.bipolar && min < 0 && max > 0;
  const def = p.defaultValue != null ? p.defaultValue : bipolar ? 0 : min;
  const [value, setValue] = useControlled(p.value, def);
  const [drag, setDrag] = useState(false);
  const dial = useRef<HTMLDivElement>(null), wheel = useRef<((e: WheelEvent) => void) | null>(null), dragRef = useRef<{ y: number; raw: number } | null>(null);

  function commit(v: number) {
    v = audioSnap(v, min, max, step);
    if (v === value) return;
    setValue(v);
    if (p.onChange) p.onChange(v);
  }
  wheel.current = (e) => {
    if (document.activeElement !== dial.current || !e.deltaY) return;
    if (e.deltaY > 0 ? value <= min : value >= max) return;
    e.preventDefault();
    commit(value + (e.deltaY < 0 ? 1 : -1) * step * (e.shiftKey ? 1 : 5));
  };
  useEffect(() => {
    const el = dial.current!;
    function onWheel(e: WheelEvent) { if (!p.disabled && wheel.current) wheel.current(e); }
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => { el.removeEventListener('wheel', onWheel); };
  }, [p.disabled]);

  const f = (value - min) / (max - min), c = bipolar ? -min / (max - min) : 0;
  const pt = (fr: number, r: number) => {
    const a = (-135 + 270 * fr) * Math.PI / 180;
    return [24 + r * Math.sin(a), 24 - r * Math.cos(a)];
  };
  const arc = (a: number, b: number) => {
    const lo = Math.min(a, b), hi = Math.max(a, b);
    if (hi - lo < 0.002) return null;
    const s = pt(lo, 17), e = pt(hi, 17);
    return 'M' + s[0].toFixed(2) + ' ' + s[1].toFixed(2) + 'A17 17 0 ' + ((hi - lo) * 270 > 180 ? 1 : 0) + ' 1 ' + e[0].toFixed(2) + ' ' + e[1].toFixed(2);
  };
  const tip = pt(f, 14), root = pt(f, 5);
  const shown = p.format ? p.format(value) : String(value);
  const text = typeof shown === 'string' ? shown : String(value);

  return h('div', { className: cx('gds-knob', 'gds-knob--' + (p.size || 'md'), p.layout === 'inline' && 'gds-knob--inline', p.disabled && 'is-disabled', p.className) },
    h('div', {
      ref: dial, id: p.id, role: 'slider', tabIndex: p.disabled ? -1 : 0, className: cx('gds-knob-dial', drag && 'is-drag'),
      'aria-label': p['aria-label'] || p.label, 'aria-valuemin': min, 'aria-valuemax': max, 'aria-valuenow': value, 'aria-valuetext': text,
      'aria-disabled': p.disabled || undefined,
      onPointerDown: (e) => {
        if (p.disabled || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        dragRef.current = { y: e.clientY, raw: value };
        setDrag(true);
      },
      onPointerMove: (e) => {
        const d = dragRef.current;
        if (!d) return;
        d.raw = audioClamp(d.raw + (d.y - e.clientY) * (max - min) / (e.shiftKey ? 1500 : 150), min, max);
        d.y = e.clientY;
        commit(d.raw);
      },
      onPointerUp: () => { dragRef.current = null; setDrag(false); },
      onPointerCancel: () => { dragRef.current = null; setDrag(false); },
      onKeyDown: (e) => {
        if (p.disabled) return;
        const v = audioKey(e, value, min, max, step);
        if (v == null) return;
        e.preventDefault();
        commit(v);
      },
      onDoubleClick: () => { if (!p.disabled) commit(def); }
    }, h('svg', { viewBox: '0 0 48 48', 'aria-hidden': true, focusable: 'false' },
      h('rect', { className: 'gds-knob-body', x: 0.5, y: 0.5, width: 47, height: 47 }),
      h('path', { className: 'gds-knob-track', d: arc(0, 1) ?? undefined }),
      bipolar && h('line', { className: 'gds-knob-mid', x1: 24, y1: 3.5, x2: 24, y2: 8 }),
      arc(c, f) && h('path', { className: 'gds-knob-arc', d: arc(c, f) ?? undefined }),
      h('line', { className: 'gds-knob-ind', x1: root[0], y1: root[1], x2: tip[0], y2: tip[1] }))),
    (p.label || p.showValue !== false) && h('div', { className: 'gds-knob-txt' },
      p.label && h('span', { className: 'gds-knob-lab' }, p.label),
      p.showValue !== false && h('output', { className: 'gds-knob-val' }, shown)));
}

export { Knob };
