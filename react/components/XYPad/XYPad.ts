import { audioClamp, audioPan, audioSnap } from '../../../core/lib/audio';
import { cx } from '../../../core/lib/utils';
import { useControlled } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { h, useRef } from '../../shared/react';
import type { CSSProperties, PointerEvent, ReactElement } from 'react';

export interface XYValue { x: number; y: number }

export interface XYPadProps {
  value?: XYValue;
  defaultValue?: XYValue;
  onChange?: (value: XYValue) => void;
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
  step?: number;
  bigStep?: number;
  xLabel?: string;
  yLabel?: string;
  formatX?: (x: number) => string;
  formatY?: (y: number) => string;
  size?: number;
  showValue?: boolean;
  label?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}

function XYPad(p: XYPadProps): ReactElement {
  const t = useT();
  const xmin = p.xMin != null ? p.xMin : -100, xmax = p.xMax != null ? p.xMax : 100;
  const ymin = p.yMin != null ? p.yMin : 0, ymax = p.yMax != null ? p.yMax : 100;
  const step = p.step || 1, big = p.bigStep || step * 10, size = p.size || 200;
  const def = p.defaultValue || { x: audioClamp(0, xmin, xmax), y: ymin };
  const [v, setV] = useControlled<XYValue>(p.value, def);
  const xl = p.xLabel || t('xy.pan'), yl = p.yLabel || t('xy.send');
  const fx = p.formatX || (xmin === -100 && xmax === 100 ? (n: number) => audioPan(n, t) : (n: number) => String(n));
  const fy = p.formatY || ((n: number) => n + '%');
  const surf = useRef<HTMLDivElement>(null), drag = useRef(false);

  function commit(x: number, y: number) {
    x = audioSnap(x, xmin, xmax, step); y = audioSnap(y, ymin, ymax, step);
    if (x === v.x && y === v.y) return;
    const next = { x: x, y: y };
    setV(next);
    if (p.onChange) p.onChange(next);
  }
  function from(e: PointerEvent<HTMLDivElement>) {
    const r = surf.current!.getBoundingClientRect();
    commit(xmin + audioClamp((e.clientX - r.left) / r.width, 0, 1) * (xmax - xmin), ymin + audioClamp(1 - (e.clientY - r.top) / r.height, 0, 1) * (ymax - ymin));
  }
  const left = (v.x - xmin) / (xmax - xmin) * 100 + '%', top = (1 - (v.y - ymin) / (ymax - ymin)) * 100 + '%';
  const text = xl + ' ' + fx(v.x) + ', ' + yl + ' ' + fy(v.y);
  const style: CSSProperties & Record<`--${string}`, string | number> = { '--s': size + 'px' };

  return h('div', { className: cx('gds-xy', p.disabled && 'is-disabled', p.className), style: style },
    h('div', {
      ref: surf, role: 'slider', tabIndex: p.disabled ? -1 : 0, className: 'gds-xy-pad', id: p.id,
      'aria-label': p.label || t('xy.label', { x: xl, y: yl.toLowerCase() }), 'aria-valuemin': xmin, 'aria-valuemax': xmax, 'aria-valuenow': v.x, 'aria-valuetext': text,
      'aria-disabled': p.disabled || undefined,
      onPointerDown: (e) => {
        if (p.disabled || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = true;
        from(e);
      },
      onPointerMove: (e) => { if (drag.current) from(e); },
      onPointerUp: () => { drag.current = false; },
      onPointerCancel: () => { drag.current = false; },
      onKeyDown: (e) => {
        if (p.disabled) return;
        const s = e.shiftKey ? big : step;
        let dx = 0, dy = 0;
        if (e.key === 'ArrowRight') dx = s; else if (e.key === 'ArrowLeft') dx = -s;
        else if (e.key === 'ArrowUp') dy = s; else if (e.key === 'ArrowDown') dy = -s;
        else if (e.key === 'Home') { e.preventDefault(); commit(def.x, def.y); return; }
        else return;
        e.preventDefault();
        commit(audioClamp(v.x + dx, xmin, xmax), audioClamp(v.y + dy, ymin, ymax));
      },
      onDoubleClick: () => { if (!p.disabled) commit(def.x, def.y); }
    },
      h('span', { className: 'gds-xy-q', 'aria-hidden': true }),
      h('span', { className: 'gds-xy-h', 'aria-hidden': true, style: { top: top } }),
      h('span', { className: 'gds-xy-v', 'aria-hidden': true, style: { left: left } }),
      h('span', { className: 'gds-xy-dot', 'aria-hidden': true, style: { left: left, top: top } })),
    p.showValue !== false && h('div', { className: 'gds-xy-vals' },
      h('output', null, h('span', null, xl), fx(v.x)),
      h('output', null, h('span', null, yl), fy(v.y))));
}

export { XYPad };
