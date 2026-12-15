import { Input } from '../Input/Input';
import { useControlled } from '../../shared/hooks';
import { inputAttrs, inputCall, inputChain, inputField, inputId, inputLockKeys, inputWrap } from '../../shared/input';
import type { InputBaseProps, InputTextNative } from '../../shared/input';
import { React, h } from '../../shared/react';
import type { CSSProperties, ForwardRefExoticComponent, KeyboardEvent, MouseEvent, ReactNode, RefAttributes } from 'react';

export type InputSliderProps = InputBaseProps<number, HTMLInputElement, {
  min?: number;
  max?: number;
  /** Default 1 */
  step?: number;
  /** Shows the value above the track, on the right. Default true. */
  showValue?: boolean;
  /** Changes how the value is shown */
  format?: (value: number) => ReactNode;
}, InputTextNative>;

const InputSlider: ForwardRefExoticComponent<InputSliderProps & RefAttributes<HTMLInputElement>> = inputField<number, HTMLInputElement, InputSliderProps>(function InputSlider(p, ref) {
  const id = inputId(p);
  const min = p.min == null ? 0 : p.min, max = p.max == null ? 100 : p.max;
  const vs = useControlled(p.value, p.defaultValue == null ? min : p.defaultValue), value = vs[0], setValue = vs[1];
  const pct = max > min ? (value - min) / (max - min) * 100 : 0;
  const head = (p.label || p.showValue !== false) && h('div', { className: 'gds-slider-head' },
    p.label && h('label', { className: 'gds-label', htmlFor: id }, p.label),
    p.showValue !== false && h('output', { className: 'gds-slider-val', htmlFor: id }, p.format ? p.format(value) : value));
  const style: CSSProperties & { '--p': string } = { '--p': pct + '%' };
  const el = h('input', {
    ...inputAttrs(p, id),
    type: 'range', ref: ref, min: min, max: max, step: p.step || 1, value: value, className: 'gds-slider', style: style,
    placeholder: undefined, autoComplete: undefined, required: undefined, readOnly: undefined,
    'aria-valuetext': p.format ? String(p.format(value)) : undefined,
    onChange: inputChain(p, 'onChange', function (e) {
      if (p.locked) return;
      const v = +e.target.value;
      setValue(v);
      if (p.onValueChange) p.onValueChange(v);
    }),
    onMouseDown: function (e: MouseEvent<HTMLInputElement>) {
      const n = p.nativeProps && p.nativeProps.onMouseDown;
      if (n) n(e);
      if (!e.defaultPrevented && p.locked) { e.preventDefault(); e.currentTarget.focus(); }
    },
    onKeyDown: function (e: KeyboardEvent<HTMLInputElement>) {
      inputCall(p, 'onKeyDown', e);
      if (p.locked) inputLockKeys(e);
    }
  });
  return inputWrap({ ...p, label: null }, id, h(React.Fragment, null, head, el));
}, { empty: function (p) { return p.min == null ? 0 : p.min; }, pick: true });
Input.Slider = InputSlider;

export { InputSlider };
