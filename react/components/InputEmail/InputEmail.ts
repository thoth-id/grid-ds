import { Input } from '../Input/Input'
import { useT } from '../../shared/i18n'
import { inputField, inputText } from '../../shared/input'
import type { InputAffixProps, InputTextNative, InputTextProps } from '../../shared/input'
import type { ForwardedRef, ForwardRefExoticComponent, ReactElement, RefAttributes } from 'react'

export interface InputEmailOwnProps extends InputAffixProps {
  multiple?: boolean
}

export type InputEmailProps = InputTextProps<HTMLInputElement, InputEmailOwnProps, InputTextNative>

const INPUT_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function isInputEmailValid(value: string, isMultiple: boolean | undefined): boolean {
  const emails = isMultiple ? value.split(',') : [value]

  return emails.every((email) => INPUT_EMAIL_PATTERN.test(email.trim()))
}

function InputEmailField(
  props: InputEmailProps,
  ref: ForwardedRef<HTMLInputElement>
): ReactElement {
  const {
    multiple
  } = props
  const t = useT()

  function check(value: string): boolean {
    return isInputEmailValid(value, multiple)
  }

  return inputText(props, ref, {
    attrs: {
      autoComplete: 'email',
      inputMode: 'email',
      multiple: multiple || undefined,
      type: 'email'
    },
    check,
    message: t('input.invalidEmail')
  })
}

const InputEmail: ForwardRefExoticComponent<InputEmailProps & RefAttributes<HTMLInputElement>> =
  inputField<string, HTMLInputElement, InputEmailProps>(InputEmailField, { empty: '' })

Input.Email = InputEmail

export { InputEmail }
