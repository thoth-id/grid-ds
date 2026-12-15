import { COLOR_HEX, COLOR_PRESETS, colorHex, colorHsv, colorNorm } from '../../../core/lib/color';
import type { Hsv } from '../../../core/lib/color';
import { clamp } from '../../../core/lib/utils';
import { Input } from '../Input/Input';
import { useControlled } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { inputField, inputHidden, inputId } from '../../shared/input';
import type { InputAffixProps, InputBaseProps } from '../../shared/input';
import { pickerName, pickerShell, pickerState, pickerTrigger } from '../../shared/pickers';
import { h, useEffect, useRef, useState } from '../../shared/react';
import type { ChangeEvent, ForwardRefExoticComponent, KeyboardEvent, PointerEvent, RefAttributes, RefObject } from 'react';

export type InputColorProps = InputBaseProps<string, HTMLButtonElement, InputAffixProps & {
  /** Swatches in the popover, as #rrggbb. 8 fit one row. */
  presets?: string[];
  defaultOpen?: boolean;
}>;

const InputColor: ForwardRefExoticComponent<InputColorProps & RefAttributes<HTMLButtonElement>> = inputField<string, HTMLButtonElement, InputColorProps>(function InputColor(p, ref) {
  const t = useT();
  const id = inputId(p);
  const vs = useControlled(p.value, colorNorm(p.defaultValue, '#111111')), value = colorNorm(vs[0], '#111111'), setValue = vs[1];
  const hs = useState(function () { return colorHsv(value); }), hsv = hs[0], setHsv = hs[1];
  const ts = useState(value), text = ts[0], setText = ts[1];
  const st = pickerState(p, ref);
  const area = useRef<HTMLDivElement>(null), hue = useRef<HTMLDivElement>(null);

  useEffect(function () {
    if (value !== colorHex(hsv)) setHsv(colorHsv(value));
    setText(value);
  }, [value]);

  function commit(c: Hsv) {
    if (p.locked) return;
    const x = colorHex(c);
    setHsv(c);
    setValue(x);
    setText(x);
    if (p.onValueChange) p.onValueChange(x);
  }
  function drag(r: RefObject<HTMLDivElement | null>, fn: (e: PointerEvent<HTMLDivElement>, r: DOMRect) => void) {
    return {
      onPointerDown: function (e: PointerEvent<HTMLDivElement>) { if (!r.current) return; r.current.setPointerCapture(e.pointerId); fn(e, r.current.getBoundingClientRect()); },
      onPointerMove: function (e: PointerEvent<HTMLDivElement>) { if (r.current && e.buttons & 1) fn(e, r.current.getBoundingClientRect()); }
    };
  }
  function onArea(e: PointerEvent<HTMLDivElement>, r: DOMRect) { commit({ h: hsv.h, s: clamp((e.clientX - r.left) / r.width), v: 1 - clamp((e.clientY - r.top) / r.height) }); }
  function onHue(e: PointerEvent<HTMLDivElement>, r: DOMRect) { commit({ h: Math.min(359.9, clamp((e.clientX - r.left) / r.width) * 360), s: hsv.s, v: hsv.v }); }
  function areaKey(e: KeyboardEvent<HTMLDivElement>) {
    const steps: Record<string, number[] | undefined> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    const d = steps[e.key];
    if (!d) return;
    e.preventDefault();
    const m = e.shiftKey ? 0.1 : 0.01;
    commit({ h: hsv.h, s: clamp(hsv.s + d[0] * m), v: clamp(hsv.v + d[1] * m) });
  }
  function hueKey(e: KeyboardEvent<HTMLDivElement>) {
    const steps: Record<string, number | undefined> = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 };
    const d = steps[e.key];
    if (!d) return;
    e.preventDefault();
    commit({ h: (hsv.h + d * (e.shiftKey ? 10 : 1) + 360) % 360, s: hsv.s, v: hsv.v });
  }
  const pure = colorHex({ h: hsv.h, s: 1, v: 1 });

  const trigger = pickerTrigger(p, id, st,
    h('span', { className: 'gds-color-val' }, h('span', { className: 'gds-swatch', style: { background: value } }), h('span', { className: 'gds-mono' }, value)),
    'caret');
  const pop = st.open && h('div', { id: id + '-pop', className: 'gds-pop gds-color', role: 'dialog', ...pickerName(p, id, t('colorPicker.label')) },
    h('div', {
      ref: area, className: 'gds-color-area', role: 'slider', tabIndex: 0,
      'aria-label': t('colorPicker.area'), 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(hsv.s * 100),
      'aria-valuetext': t('colorPicker.areaValue', { s: Math.round(hsv.s * 100), v: Math.round(hsv.v * 100) }),
      style: { backgroundColor: pure }, onKeyDown: areaKey, ...drag(area, onArea)
    },
      h('span', { className: 'gds-color-thumb', style: { left: hsv.s * 100 + '%', top: (1 - hsv.v) * 100 + '%', background: value } })),
    h('div', {
      ref: hue, className: 'gds-color-hue', role: 'slider', tabIndex: 0,
      'aria-label': t('colorPicker.hue'), 'aria-valuemin': 0, 'aria-valuemax': 360, 'aria-valuenow': Math.round(hsv.h),
      onKeyDown: hueKey, ...drag(hue, onHue)
    },
      h('span', { className: 'gds-color-thumb gds-color-thumb--bar', style: { left: hsv.h / 360 * 100 + '%', background: pure } })),
    h('div', { className: 'gds-color-presets' }, (p.presets || COLOR_PRESETS).map(function (c) {
      return h('button', {
        key: c, type: 'button', className: 'gds-color-preset', 'aria-label': c,
        'aria-pressed': colorNorm(c, '') === value, style: { background: c },
        onClick: function () { commit(colorHsv(c)); }
      });
    })),
    h('input', {
      className: 'gds-input gds-mono', 'aria-label': t('colorPicker.hex'), value: text, spellCheck: false,
      onChange: function (e: ChangeEvent<HTMLInputElement>) {
        const s = e.target.value, x = s.charAt(0) === '#' ? s : '#' + s;
        setText(s);
        if (COLOR_HEX.test(x)) commit(colorHsv(x));
      },
      onBlur: function () { setText(value); }
    }));
  return pickerShell(p, id, st, trigger, pop, null, inputHidden(p.name, value, p.disabled));
}, { empty: '#111111', pick: true });
Input.Color = InputColor;

export { InputColor };
