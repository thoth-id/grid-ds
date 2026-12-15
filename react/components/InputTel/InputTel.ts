import { omit } from '../../../core/lib/utils';
import { Input } from '../Input/Input';
import { InputMask } from '../InputMask/InputMask';
import type { InputMaskProps } from '../InputMask/InputMask';
import { React, h } from '../../shared/react';
import type { ForwardRefExoticComponent, InputHTMLAttributes, RefAttributes } from 'react';

export type InputTelProps = Omit<InputMaskProps, 'mask'> & {
  /** Defaults to the `phone` mask */
  mask?: InputMaskProps['mask'];
  /** Shows +55 as a fixed prefix */
  showCountryCode?: boolean;
};

const InputTel: ForwardRefExoticComponent<InputTelProps & RefAttributes<HTMLInputElement>> = React.forwardRef<HTMLInputElement, InputTelProps>(function InputTel(p, ref) {
  // `type` is not part of the public nativeProps, but this wrapper sets it.
  const native: InputHTMLAttributes<HTMLInputElement> = { type: 'tel', inputMode: 'tel', ...p.nativeProps };
  return h(InputMask, {
    autoComplete: 'tel-national', ...omit(p, ['showCountryCode', 'nativeProps']),
    ref: ref,
    mask: p.mask || 'phone',
    prefix: p.showCountryCode ? '+55' : p.prefix,
    nativeProps: native
  });
});
Input.Tel = InputTel;

export { InputTel };
