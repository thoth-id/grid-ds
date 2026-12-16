import { Input } from '../Input/Input'
import { InputMask } from '../InputMask/InputMask'
import type { InputMaskProps } from '../InputMask/InputMask'
import { React, h } from '../../shared/react'
import type { ForwardedRef, ForwardRefExoticComponent, InputHTMLAttributes, ReactElement, RefAttributes } from 'react'

export interface InputTelOwnProps {
  /** Defaults to the `phone` mask */
  mask?: InputMaskProps['mask']
  /** Shows +55 as a fixed prefix */
  showCountryCode?: boolean
}

export type InputTelProps = Omit<InputMaskProps, 'mask'> & InputTelOwnProps

function InputTelField(
  props: InputTelProps,
  ref: ForwardedRef<HTMLInputElement>
): ReactElement {
  const {
    mask,
    nativeProps,
    prefix,
    showCountryCode: hasCountryCode,
    ...rest
  } = props
  // `type` is not part of the public nativeProps, but this wrapper sets it.
  const native: InputHTMLAttributes<HTMLInputElement> = {
    inputMode: 'tel',
    type: 'tel',
    ...nativeProps
  }

  return h(InputMask, {
    autoComplete: 'tel-national',
    ...rest,
    ref,
    mask: mask || 'phone',
    nativeProps: native,
    prefix: hasCountryCode ? '+55' : prefix
  })
}

const InputTel: ForwardRefExoticComponent<InputTelProps & RefAttributes<HTMLInputElement>> =
  React.forwardRef<HTMLInputElement, InputTelProps>(InputTelField)

Input.Tel = InputTel

export { InputTel }
