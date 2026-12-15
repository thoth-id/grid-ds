import { timeMinutes } from '../../../core/lib/dates';
import { pad } from '../../../core/lib/utils';
import { Input } from '../Input/Input';
import { useControlled } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { inputField, inputHidden, inputId } from '../../shared/input';
import type { InputAffixProps, InputBaseProps } from '../../shared/input';
import { pickerClear, pickerName, pickerShell, pickerState, pickerTrigger } from '../../shared/pickers';
import { h, useEffect, useRef } from '../../shared/react';
import type { ForwardRefExoticComponent, KeyboardEvent, RefAttributes } from 'react';

export type InputTimeProps = InputBaseProps<string | null, HTMLButtonElement, InputAffixProps & {
  /** 24-hour HH:mm */
  min?: string;
  /** 24-hour HH:mm */
  max?: string;
  /** Minute step, default 15 */
  step?: number;
  hourLabel?: string;
  minuteLabel?: string;
  defaultOpen?: boolean;
}>;

const InputTime: ForwardRefExoticComponent<InputTimeProps & RefAttributes<HTMLButtonElement>> = inputField<string | null, HTMLButtonElement, InputTimeProps>(function InputTime(p, ref) {
  const t = useT();
  const id = inputId(p);
  const step = p.step || 15;
  const vs = useControlled(p.value, p.defaultValue === undefined ? null : p.defaultValue), value = vs[0], setValue = vs[1];
  const st = pickerState(p, ref);
  const pop = useRef<HTMLDivElement>(null);
  const parts = value ? value.split(':') : [], hh = parts[0], mm = parts[1];
  const lo = timeMinutes(p.min), hi = timeMinutes(p.max);
  const hours: string[] = [], mins: string[] = [];
  for (let i = 0; i < 24; i++) hours.push(pad(i));
  for (let j = 0; j < 60; j += step) mins.push(pad(j));

  function ok(h24: string, m: string): boolean {
    const n = +h24 * 60 + +m;
    return (lo == null || n >= lo) && (hi == null || n <= hi);
  }
  function firstMin(h24: string): string | undefined { return mins.filter(function (m) { return ok(h24, m); })[0]; }
  function hourOff(x: string): boolean { return firstMin(x) === undefined; }

  useEffect(function () {
    if (!st.open || !pop.current) return;
    pop.current.querySelectorAll<HTMLElement>('.gds-time-col').forEach(function (col) {
      const s = col.querySelector<HTMLElement>('[aria-pressed="true"]'), hd = col.querySelector<HTMLElement>('.gds-time-head');
      if (!s || !hd) return;
      const head = hd.offsetHeight, row = s.offsetHeight;
      const rows = Math.floor((col.clientHeight - head) / row);
      col.scrollTop = Math.max(0, (s.offsetTop - head) / row - Math.floor((rows - 1) / 2)) * row;
    });
    if (st.user.current) {
      const f = pop.current.querySelector<HTMLElement>('[aria-pressed="true"]') || pop.current.querySelector<HTMLElement>('.gds-time-opt:not(:disabled)');
      if (f) f.focus({ preventScroll: true });
    }
  }, [st.open]);

  function commit(v: string | null) {
    if (p.locked) return;
    setValue(v);
    if (p.onValueChange) p.onValueChange(v);
  }
  function pickHour(x: string) {
    commit(x + ':' + (mm && ok(x, mm) ? mm : firstMin(x)));
  }
  function pickMinute(x: string) {
    const h24 = hh || hours.filter(function (k) { return ok(k, x); })[0];
    commit(h24 + ':' + x);
    st.close();
  }
  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const el = e.target as HTMLElement;
    if (e.key === 'Escape') { e.preventDefault(); st.close(); return; }
    if (el.classList.contains('gds-time-opt') && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      let n = e.key === 'ArrowDown' ? el.nextElementSibling : el.previousElementSibling;
      while (n instanceof HTMLButtonElement && n.disabled) n = e.key === 'ArrowDown' ? n.nextElementSibling : n.previousElementSibling;
      if (n instanceof HTMLElement && n.classList.contains('gds-time-opt')) n.focus();
    }
  }
  function column(label: string, items: string[], current: string | undefined, off: (x: string) => boolean, pick: (x: string) => void) {
    return h('div', { className: 'gds-time-col', role: 'group', 'aria-label': label },
      h('div', { className: 'gds-time-head', 'aria-hidden': true }, label),
      items.map(function (x) {
        return h('button', { key: x, type: 'button', className: 'gds-time-opt', 'aria-pressed': x === current, disabled: off(x), onClick: function () { pick(x); } }, x);
      }));
  }

  const trigger = pickerTrigger(p, id, st, h('span', { className: value ? 'gds-value gds-mono' : 'gds-placeholder' }, value || p.placeholder || '--:--'), 'clock', function () { commit(null); });
  const popover = st.open && h('div', { id: id + '-pop', className: 'gds-pop gds-time', ref: pop, role: 'dialog', onKeyDown: onKey, ...pickerName(p, id, t('timePicker.label')) },
    column(p.hourLabel || t('timePicker.hour'), hours, hh, hourOff, pickHour),
    column(p.minuteLabel || t('timePicker.minute'), mins, mm, function (x) { return hh ? !ok(hh, x) : hours.every(function (k) { return !ok(k, x); }); }, pickMinute));
  const trail = value != null && !st.frozen ? pickerClear(t('inputPicker.clear'), function () { commit(null); if (st.btn.current) st.btn.current.focus(); }) : null;
  return pickerShell(p, id, st, trigger, popover, trail, inputHidden(p.name, value, p.disabled));
}, { empty: null, pick: true });
Input.Time = InputTime;

export { InputTime };
