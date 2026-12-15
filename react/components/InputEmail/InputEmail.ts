import { Input } from '../Input/Input';
import { useT } from '../../shared/i18n';
import { inputField, inputText } from '../../shared/input';
import type { InputAffixProps, InputTextNative, InputTextProps } from '../../shared/input';
import type { ForwardRefExoticComponent, RefAttributes } from 'react';

export type InputEmailProps = InputTextProps<HTMLInputElement, InputAffixProps & { multiple?: boolean }, InputTextNative>;

function inputEmailValid(v: string, multiple?: boolean): boolean {
  return (multiple ? v.split(',') : [v]).every(function (x) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.trim()); });
}

const InputEmail: ForwardRefExoticComponent<InputEmailProps & RefAttributes<HTMLInputElement>> = inputField<string, HTMLInputElement, InputEmailProps>(function InputEmail(p, ref) {
  const t = useT();
  return inputText(p, ref, {
    attrs: { type: 'email', inputMode: 'email', autoComplete: 'email', multiple: p.multiple || undefined },
    check: function (v) { return inputEmailValid(v, p.multiple); },
    message: t('input.invalidEmail')
  });
}, { empty: '' });
Input.Email = InputEmail;

export { InputEmail };
