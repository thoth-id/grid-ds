import { cx } from '../../../core/lib/utils';
import { Input } from '../Input/Input';
import { useControlled } from '../../shared/hooks';
import { Icon } from '../../shared/icon';
import { inputAttrs, inputChain, inputField, inputId, inputRef, inputWrap } from '../../shared/input';
import type { InputBaseProps, InputTextNative } from '../../shared/input';
import { h, useEffect, useRef } from '../../shared/react';
import type { ForwardRefExoticComponent, ReactNode, RefAttributes } from 'react';

export type InputCheckboxProps = InputBaseProps<boolean | null, HTMLInputElement, {
  /** Text next to the box. Unlike other fields it is not drawn above. */
  label?: ReactNode;
  /** Gets a boolean: a click on `null` (indeterminate) gives `true` */
  onValueChange?: (value: boolean) => void;
}, InputTextNative> & {
  /** The native `value` that a form submits when checked. Default "on". */
  nativeProps?: { value?: string };
};

// The field helpers take `onValueChange` with the full value type; the public prop narrows it to boolean.
type InputCheckboxHost = Omit<InputCheckboxProps, 'onValueChange'> & { onValueChange?: (value: boolean | null) => void };

const InputCheckbox = inputField<boolean | null, HTMLInputElement, InputCheckboxHost>(function InputCheckbox(p, ref) {
  const id = inputId(p);
  const vs = useControlled(p.value, p.defaultValue === undefined ? false : p.defaultValue), value = vs[0], setValue = vs[1];
  const own = useRef<HTMLInputElement | null>(null), setRef = inputRef(ref, own);
  useEffect(function () { if (own.current) own.current.indeterminate = value == null; });
  const frozen = p.locked || p.disabled;
  const box = h('label', { className: cx('gds-check', p.disabled && 'is-disabled'), htmlFor: id },
    h('input', {
      ...inputAttrs(p, id),
      type: 'checkbox', ref: setRef, className: 'gds-check-input', checked: value === true, placeholder: undefined, readOnly: undefined,
      'aria-checked': value == null ? 'mixed' : undefined,
      onChange: inputChain(p, 'onChange', function (e) {
        if (frozen) { e.target.indeterminate = value == null; return; }
        const next = value !== true;
        setValue(next);
        if (p.onValueChange) p.onValueChange(next);
      })
    }),
    h('span', { className: 'gds-check-box', 'aria-hidden': true },
      h(Icon, { name: 'check', className: 'gds-check-mark', size: 12 }),
      h('span', { className: 'gds-check-dash' })),
    p.label && h('span', { className: 'gds-check-label' }, p.label));
  return inputWrap({ ...p, label: null }, id, box);
}, { empty: false, pick: true }) as ForwardRefExoticComponent<InputCheckboxProps & RefAttributes<HTMLInputElement>>;
Input.Checkbox = InputCheckbox;

export { InputCheckbox };
