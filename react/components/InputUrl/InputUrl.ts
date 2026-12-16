import { Input } from '../Input/Input'
import { useT } from '../../shared/i18n'
import { inputField, inputText } from '../../shared/input'
import type { InputAffixProps, InputTextNative, InputTextProps } from '../../shared/input'
import type { ForwardedRef, ForwardRefExoticComponent, ReactElement, RefAttributes } from 'react'

export type InputUrlProps = InputTextProps<HTMLInputElement, InputAffixProps, InputTextNative>

const INPUT_URL_PATTERN = /^[a-z][a-z0-9+.-]*:\/\/[^\s\/?#]+\S*$/i

function InputUrlField(
  props: InputUrlProps,
  ref: ForwardedRef<HTMLInputElement>
): ReactElement {
  const t = useT()

  function check(value: string): boolean {
    return INPUT_URL_PATTERN.test(value.trim())
  }

  return inputText(props, ref, {
    attrs: {
      inputMode: 'url',
      type: 'url'
    },
    check,
    message: t('input.invalidUrl')
  })
}

const InputUrl: ForwardRefExoticComponent<InputUrlProps & RefAttributes<HTMLInputElement>> =
  inputField<string, HTMLInputElement, InputUrlProps>(InputUrlField, { empty: '' })

Input.Url = InputUrl

export { InputUrl }
