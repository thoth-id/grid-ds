import { numberDecimals, numberParse, numberSeps } from '../../../core/lib/numbers';
import { IconButton } from '../IconButton/IconButton';
import { Input } from '../Input/Input';
import { useControlled } from '../../shared/hooks';
import { useLocale, useT } from '../../shared/i18n';
import { inputAddon, inputAttrs, inputCall, inputField, inputHidden, inputId, inputRef, inputWrap } from '../../shared/input';
import type { InputAffixProps, InputBaseProps, InputTextNative } from '../../shared/input';
import { h, useEffect, useRef, useState } from '../../shared/react';
import type { ChangeEvent, FocusEvent, ForwardRefExoticComponent, InputHTMLAttributes, KeyboardEvent, MouseEvent, PointerEvent, RefAttributes } from 'react';
import type { IconName } from '../../../core/lib/icons';

export type InputNumberProps = InputBaseProps<number | null, HTMLInputElement, InputAffixProps & {
  min?: number;
  max?: number;
  /** Default 1 */
  step?: number;
  /** Fixed decimal places. Default: the decimals of `step` */
  precision?: number;
  /** Format and parse locale. Defaults to the GridProvider locale, then "en-US". */
  locale?: string;
  decrementLabel?: string;
  incrementLabel?: string;
}, InputTextNative>;

const InputNumber: ForwardRefExoticComponent<InputNumberProps & RefAttributes<HTMLInputElement>> = inputField<number | null, HTMLInputElement, InputNumberProps>(function InputNumber(p, ref) {
  const t = useT();
  const id = inputId(p);
  const step = p.step || 1, locale = useLocale(p.locale) || 'en-US';
  const digits = p.precision != null ? p.precision : numberDecimals(step);
  const vs = useControlled(p.value, p.defaultValue == null ? null : p.defaultValue), value = vs[0], setValue = vs[1];
  const seps = numberSeps(locale);
  function fmt(n: number | null | undefined): string {
    if (n == null) return '';
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: p.precision != null ? p.precision : 0,
      maximumFractionDigits: p.precision != null ? p.precision : Math.max(digits, 10)
    }).format(n);
  }
  const ts = useState(function () { return fmt(value); }), text = ts[0], setText = ts[1];
  const editing = useRef(false), cur = useRef(value), input = useRef<HTMLInputElement | null>(null), delay = useRef(0), tick = useRef(0);
  const setRef = inputRef(ref, input);
  const frozen = p.locked || p.disabled;
  cur.current = value;
  useEffect(function () { if (!editing.current) setText(fmt(value)); }, [value, locale, p.precision, step]);
  useEffect(function () { return stop; }, []);

  function clampv(n: number): number {
    if (p.min != null) n = Math.max(p.min, n);
    if (p.max != null) n = Math.min(p.max, n);
    return n;
  }
  function snap(n: number): number { return +n.toFixed(digits); }
  function emit(n: number | null): boolean {
    if (n === cur.current) return false;
    cur.current = n;
    setValue(n);
    if (p.onValueChange) p.onValueChange(n);
    return true;
  }
  function stepBy(k: number): boolean {
    const n = clampv(snap((cur.current == null ? 0 : cur.current) + k * step));
    const changed = emit(n);
    setText(fmt(n));
    return changed;
  }
  function stop() { clearTimeout(delay.current); clearInterval(tick.current); }
  function start(dir: number, e: PointerEvent<HTMLElement>) {
    if (e.button !== 0 || frozen) return;
    if (e.currentTarget.setPointerCapture) e.currentTarget.setPointerCapture(e.pointerId);
    if (input.current) input.current.focus();
    stop();
    stepBy(dir);
    delay.current = setTimeout(function () {
      tick.current = setInterval(function () { if (!stepBy(dir)) stop(); }, 60);
    }, 400);
  }
  function onText(e: ChangeEvent<HTMLInputElement>) {
    if (p.locked) return;
    const s = e.target.value, n = numberParse(s, seps);
    setText(s);
    if (n === null) emit(null);
    else if (!isNaN(n)) emit(n);
  }
  function onBlur(e: FocusEvent<HTMLInputElement>) {
    editing.current = false;
    if (!p.locked) {
      let n = numberParse(text, seps);
      if (n === null) { emit(null); setText(''); }
      else if (isNaN(n)) setText(fmt(cur.current));
      else {
        n = clampv(p.precision != null ? snap(n) : n);
        emit(n);
        setText(fmt(n));
      }
    }
    inputCall(p, 'onBlur', e);
  }
  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    inputCall(p, 'onKeyDown', e);
    if (p.locked || e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key;
    if (k === 'ArrowUp' || k === 'ArrowDown' || k === 'PageUp' || k === 'PageDown') {
      e.preventDefault();
      stepBy((k === 'ArrowUp' || k === 'PageUp' ? 1 : -1) * (k.charAt(0) === 'P' ? 10 : 1));
    } else if ((k === 'Home' && p.min != null) || (k === 'End' && p.max != null)) {
      e.preventDefault();
      const n = k === 'Home' ? p.min : p.max;
      if (n == null) return;
      emit(n);
      setText(fmt(n));
    }
  }

  const atMin = value != null && p.min != null && value <= p.min;
  const atMax = value != null && p.max != null && value >= p.max;
  function stepper(dir: number, icon: IconName, label: string, off: boolean) {
    return h(IconButton, {
      icon: icon, 'aria-label': label, className: 'gds-num-btn', tabIndex: -1, disabled: p.disabled,
      'aria-disabled': off || p.locked || undefined,
      onMouseDown: function (e: MouseEvent<HTMLElement>) { e.preventDefault(); },
      onPointerDown: function (e: PointerEvent<HTMLElement>) { start(dir, e); },
      onPointerUp: stop, onPointerCancel: stop, onLostPointerCapture: stop,
      onClick: function (e: MouseEvent<HTMLElement>) { if (e.detail === 0 && !off && !p.locked) stepBy(dir); }
    });
  }

  const attrs: InputHTMLAttributes<HTMLInputElement> & RefAttributes<HTMLInputElement> = {
    ...inputAttrs(p, id, { type: 'text', inputMode: 'decimal', autoComplete: 'off' }),
    ref: setRef, className: 'gds-input gds-num-input', role: 'spinbutton', name: undefined, value: text,
    'aria-valuenow': value == null ? undefined : value, 'aria-valuemin': p.min, 'aria-valuemax': p.max,
    'aria-valuetext': value == null ? undefined : fmt(value),
    onFocus: function (e: FocusEvent<HTMLInputElement>) { editing.current = true; inputCall(p, 'onFocus', e); }, onBlur: onBlur, onChange: onText, onKeyDown: onKey
  };

  return inputWrap(p, id, h('div', { className: 'gds-num' },
    stepper(-1, 'remove', p.decrementLabel || t('numberInput.decrease'), atMin),
    p.prefix && inputAddon(p.prefix),
    h('input', attrs),
    p.suffix && inputAddon(p.suffix),
    stepper(1, 'add', p.incrementLabel || t('numberInput.increase'), atMax),
    inputHidden(p.name, value, p.disabled)));
}, { empty: null });
Input.Number = InputNumber;

export { InputNumber };
