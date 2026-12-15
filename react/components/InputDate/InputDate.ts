import { fromISO, toISO } from '../../../core/lib/dates';
import { Calendar } from '../Calendar/Calendar';
import { Input } from '../Input/Input';
import { useControlled } from '../../shared/hooks';
import { useLocale, useT } from '../../shared/i18n';
import { inputField, inputHidden, inputId } from '../../shared/input';
import type { InputAffixProps, InputBaseProps } from '../../shared/input';
import { pickerClear, pickerName, pickerShell, pickerState, pickerTrigger } from '../../shared/pickers';
import { h, useState } from '../../shared/react';
import type { ForwardRefExoticComponent, RefAttributes } from 'react';

export type InputDateProps = InputBaseProps<string | null, HTMLButtonElement, InputAffixProps & {
  /** ISO date, YYYY-MM-DD */
  min?: string;
  /** ISO date, YYYY-MM-DD */
  max?: string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  /** 0 = Sunday, 1 = Monday */
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  defaultOpen?: boolean;
}>;

const InputDate: ForwardRefExoticComponent<InputDateProps & RefAttributes<HTMLButtonElement>> = inputField<string | null, HTMLButtonElement, InputDateProps>(function InputDate(p, ref) {
  const t = useT();
  const id = inputId(p), locale = useLocale(p.locale);
  const vs = useControlled(p.value, p.defaultValue === undefined ? null : p.defaultValue), value = vs[0], setValue = vs[1];
  const selected = fromISO(value);
  const fs = useState(selected || new Date()), focus = fs[0], setFocus = fs[1];
  const st = pickerState(p, ref, function () { setFocus(selected || new Date()); });
  const fmt = new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short', year: 'numeric' });

  function commit(v: string | null) {
    if (p.locked) return;
    setValue(v);
    if (p.onValueChange) p.onValueChange(v);
  }
  function clear() { commit(null); }

  const trigger = pickerTrigger(p, id, st, h('span', { className: selected ? 'gds-value gds-tnum' : 'gds-placeholder' }, selected ? fmt.format(selected) : (p.placeholder || t('datePicker.placeholder'))), 'calendar', clear);
  const pop = st.open && h('div', { id: id + '-pop', className: 'gds-pop gds-pop--fit', role: 'dialog', ...pickerName(p, id, t('datePicker.label')) },
    h(Calendar, {
      value: selected, focus: focus, setFocus: setFocus, locale: p.locale, weekStart: p.weekStart,
      min: fromISO(p.min), max: fromISO(p.max), autoFocus: st.user.current, onClose: st.close,
      onSelect: function (d) { commit(toISO(d)); st.close(); }
    }));
  const trail = value != null && !st.frozen ? pickerClear(t('inputPicker.clear'), function () { clear(); if (st.btn.current) st.btn.current.focus(); }) : null;
  return pickerShell(p, id, st, trigger, pop, trail, inputHidden(p.name, value, p.disabled));
}, { empty: null, pick: true });
Input.Date = InputDate;

export { InputDate };
