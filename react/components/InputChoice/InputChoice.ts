import { cx } from '../../../core/lib/utils';
import { Input } from '../Input/Input';
import type { InputOption } from '../InputSelect/InputSelect';
import { useControlled } from '../../shared/hooks';
import { Icon } from '../../shared/icon';
import { inputCall, inputField, inputGroupAttrs, inputGroupStop, inputId, inputLockKeys, inputWrap } from '../../shared/input';
import type { InputBaseProps } from '../../shared/input';
import { h, useId } from '../../shared/react';
import type { CSSProperties, ForwardRefExoticComponent, HTMLAttributes, KeyboardEvent, ReactNode, RefAttributes } from 'react';

export interface InputChoiceOption extends InputOption { description?: ReactNode }
type InputChoiceShared = {
  options: InputChoiceOption[];
  /** Legend of the group */
  label?: ReactNode;
  /** Width of each cell in px. Default 180. */
  minWidth?: number;
};
export type InputChoiceProps =
  | InputBaseProps<string | null, HTMLInputElement, InputChoiceShared & { multiple?: false }, HTMLAttributes<HTMLFieldSetElement>>
  | InputBaseProps<string[], HTMLInputElement, InputChoiceShared & { multiple: true }, HTMLAttributes<HTMLFieldSetElement>>;

// One body for both shapes: the value is a string or null, or an array when `multiple`.
// The helpers type the native props and events by the element of the ref, so the fieldset is typed as that element too.
type InputChoiceHost = InputBaseProps<string | string[] | null, HTMLInputElement, InputChoiceShared & { multiple?: boolean }, HTMLAttributes<HTMLInputElement>>;

const InputChoice = inputField<string | string[] | null, HTMLInputElement, InputChoiceHost>(function InputChoice(p, ref) {
  const id = inputId(p), auto = useId(), name = p.name || auto;
  const multi = !!p.multiple, opts = p.options || [];
  const vs = useControlled(p.value, p.defaultValue != null ? p.defaultValue : (multi ? [] : null)), value = vs[0], setValue = vs[1];
  const frozen = p.locked || p.disabled;
  function isOn(v: string): boolean { return Array.isArray(value) ? value.indexOf(v) >= 0 : value === v; }
  const stop = inputGroupStop(opts, isOn);
  function toggle(v: string) {
    if (frozen) return;
    const next = Array.isArray(value) ? (isOn(v) ? value.filter(function (x) { return x !== v; }) : value.concat(v)) : v;
    setValue(next);
    if (p.onValueChange) p.onValueChange(next);
  }
  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    inputCall(p, 'onKeyDown', e);
    if (p.locked) inputLockKeys(e);
  }
  const style: CSSProperties & { '--gds-min'?: string } | undefined = p.minWidth ? { '--gds-min': p.minWidth + 'px' } : undefined;
  const group = h<HTMLAttributes<HTMLInputElement>, HTMLInputElement>('fieldset', {
    ...inputGroupAttrs(p, id),
    className: 'gds-choices', role: multi ? undefined : 'radiogroup', onKeyDown: onKey,
    'aria-required': !multi && p.required || undefined, 'aria-readonly': !multi && p.locked || undefined
  },
    p.label && h('legend', { className: 'gds-label' }, p.label),
    h('div', { className: 'gds-choices-grid', style: style }, opts.map(function (o, i) {
      const off = o.disabled || p.disabled;
      return h('label', { key: o.value, className: cx('gds-choice', off && 'is-disabled') },
        h('input', {
          type: multi ? 'checkbox' : 'radio', name: name, value: o.value, checked: isOn(o.value), disabled: off || undefined,
          ref: i === stop ? ref : undefined, autoFocus: i === stop ? p.autoFocus : undefined,
          'aria-readonly': multi && p.locked || undefined, className: 'gds-check-input', onChange: function () { toggle(o.value); }
        }),
        h('span', { className: multi ? 'gds-check-box' : 'gds-radio-dot', 'aria-hidden': true }, multi && h(Icon, { name: 'check', className: 'gds-check-mark', size: 12 })),
        h('span', { className: 'gds-choice-text' },
          h('span', { className: 'gds-choice-title' }, o.label),
          o.description && h('span', { className: 'gds-choice-desc' }, o.description)));
    })));
  return inputWrap({ ...p, label: null }, id, group);
}, { empty: function (p) { return p.multiple ? [] : null; }, pick: true }) as ForwardRefExoticComponent<InputChoiceProps & RefAttributes<HTMLInputElement>>;
Input.Choice = InputChoice;

export { InputChoice };
