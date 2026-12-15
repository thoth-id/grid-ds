import { cx } from '../../../core/lib/utils';
import { Input } from '../Input/Input';
import type { InputOption } from '../InputSelect/InputSelect';
import { useControlled } from '../../shared/hooks';
import { inputCall, inputField, inputGroupAttrs, inputGroupStop, inputId, inputLockKeys, inputWrap } from '../../shared/input';
import type { InputBaseProps } from '../../shared/input';
import { h, useId } from '../../shared/react';
import type { ForwardRefExoticComponent, HTMLAttributes, KeyboardEvent, ReactNode, RefAttributes } from 'react';

export type InputRadioProps = InputBaseProps<string | null, HTMLInputElement, {
  options: InputOption[];
  /** Legend of the group */
  label?: ReactNode;
  orientation?: 'vertical' | 'horizontal';
}, HTMLAttributes<HTMLFieldSetElement>>;

// The helpers type the native props and events by the element of the ref, so the fieldset is typed as that element too.
type InputRadioHost = Omit<InputRadioProps, 'nativeProps'> & { nativeProps?: HTMLAttributes<HTMLInputElement> };

const InputRadio = inputField<string | null, HTMLInputElement, InputRadioHost>(function InputRadio(p, ref) {
  const id = inputId(p), auto = useId(), name = p.name || auto;
  const opts = p.options || [];
  const vs = useControlled(p.value, p.defaultValue == null ? null : p.defaultValue), value = vs[0], setValue = vs[1];
  const stop = inputGroupStop(opts, function (v) { return v === value; });
  const frozen = p.locked || p.disabled;
  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    inputCall(p, 'onKeyDown', e);
    if (p.locked) inputLockKeys(e);
  }
  const group = h<HTMLAttributes<HTMLInputElement>, HTMLInputElement>('fieldset', {
    ...inputGroupAttrs(p, id),
    className: cx('gds-radios', p.orientation === 'horizontal' && 'is-row'), role: 'radiogroup',
    'aria-required': p.required || undefined, 'aria-readonly': p.locked || undefined, onKeyDown: onKey
  },
    p.label && h('legend', { className: 'gds-label' }, p.label),
    opts.map(function (o, i) {
      return h('label', { key: o.value, className: cx('gds-check', (o.disabled || p.disabled) && 'is-disabled') },
        h('input', {
          type: 'radio', name: name, value: o.value, checked: value === o.value, disabled: o.disabled || p.disabled || undefined,
          ref: i === stop ? ref : undefined, autoFocus: i === stop ? p.autoFocus : undefined, className: 'gds-check-input',
          onChange: function () {
            if (frozen) return;
            setValue(o.value);
            if (p.onValueChange) p.onValueChange(o.value);
          }
        }),
        h('span', { className: 'gds-radio-dot', 'aria-hidden': true }),
        h('span', { className: 'gds-check-label' }, o.label));
    }));
  return inputWrap({ ...p, label: null }, id, group);
}, { empty: null, pick: true }) as ForwardRefExoticComponent<InputRadioProps & RefAttributes<HTMLInputElement>>;
Input.Radio = InputRadio;

export { InputRadio };
