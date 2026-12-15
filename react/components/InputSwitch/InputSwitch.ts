import { cx } from '../../../core/lib/utils';
import { Input } from '../Input/Input';
import { useControlled } from '../../shared/hooks';
import { inputAttrs, inputChain, inputField, inputHidden, inputId, inputWrap } from '../../shared/input';
import type { InputBaseProps } from '../../shared/input';
import { React, h } from '../../shared/react';
import type { ButtonHTMLAttributes, ForwardRefExoticComponent, InputHTMLAttributes, ReactNode, RefAttributes } from 'react';

export type InputSwitchProps = InputBaseProps<boolean, HTMLButtonElement, {
  /** Text next to the switch. Unlike other fields it is not drawn above. */
  label?: ReactNode;
}> & {
  /** The native `value` that a form submits when on. Default "on". */
  nativeProps?: { value?: string };
};

const InputSwitch: ForwardRefExoticComponent<InputSwitchProps & RefAttributes<HTMLButtonElement>> = inputField<boolean, HTMLButtonElement, InputSwitchProps>(function InputSwitch(p, ref) {
  const id = inputId(p);
  const vs = useControlled(p.value, !!p.defaultValue), on = vs[0], setOn = vs[1];
  const frozen = p.locked || p.disabled;
  // Includes the text-input attributes the button clears.
  const attrs: ButtonHTMLAttributes<HTMLButtonElement> & RefAttributes<HTMLButtonElement> & Pick<InputHTMLAttributes<HTMLButtonElement>, 'placeholder' | 'autoComplete' | 'readOnly' | 'required'> = {
      ...inputAttrs(p, id, { type: 'button' }),
      ref: ref, role: 'switch', className: 'gds-switch', name: undefined, placeholder: undefined, autoComplete: undefined,
      required: undefined, readOnly: undefined, 'aria-required': p.required || undefined, 'aria-checked': on,
      onClick: inputChain(p, 'onClick', function () {
        if (frozen) return;
        setOn(!on);
        if (p.onValueChange) p.onValueChange(!on);
      })
  };
  const row = h('div', { className: cx('gds-switch-row', p.disabled && 'is-disabled') },
    h('button', attrs, h('span', { className: 'gds-switch-thumb' })),
    p.label && h('label', { htmlFor: id, className: 'gds-check-label' }, p.label));
  const native = p.nativeProps && p.nativeProps.value;
  return inputWrap({ ...p, label: null }, id, h(React.Fragment, null, row, on && inputHidden(p.name, native || 'on', p.disabled)));
}, { empty: false, pick: true });
Input.Switch = InputSwitch;

export { InputSwitch };
