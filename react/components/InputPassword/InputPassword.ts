import { IconButton } from '../IconButton/IconButton'
import { Input } from '../Input/Input'
import { useT } from '../../shared/i18n'
import { inputField, inputText } from '../../shared/input'
import type { InputAffixProps, InputTextNative, InputTextProps } from '../../shared/input'
import { h, useState } from '../../shared/react'
import type { ForwardedRef, ForwardRefExoticComponent, ReactElement, RefAttributes } from 'react'

export interface InputPasswordOwnProps extends InputAffixProps {
  maxLength?: number
  minLength?: number
}

export type InputPasswordProps = InputTextProps<HTMLInputElement, InputPasswordOwnProps, InputTextNative>

function InputPasswordField(
  props: InputPasswordProps,
  ref: ForwardedRef<HTMLInputElement>
): ReactElement {
  const {
    disabled
  } = props
  const t = useT()
  const [isShown, setIsShown] = useState(false)

  function onToggle(): void {
    setIsShown(!isShown)
  }

  function renderTrail(): ReactElement {
    return h(IconButton, {
      'aria-label': t('input.showPassword'),
      'aria-pressed': isShown,
      disabled,
      icon: isShown ? 'visibility_off' : 'visibility',
      onClick: onToggle
    })
  }

  return inputText(props, ref, {
    attrs: { type: isShown ? 'text' : 'password' },
    trail: renderTrail
  })
}

const InputPassword: ForwardRefExoticComponent<InputPasswordProps & RefAttributes<HTMLInputElement>> =
  inputField<string, HTMLInputElement, InputPasswordProps>(InputPasswordField, { empty: '' })

Input.Password = InputPassword

export { InputPassword }
