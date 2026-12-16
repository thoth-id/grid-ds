import { cx } from '../../../../core/src/utils'
import { Input } from '../Input/Input'
import { useControlled } from '../../shared/hooks'
import { inputAttrs, inputChain, inputField, inputHidden, inputId, inputWrap } from '../../shared/input'
import type { InputBaseProps, InputComponent } from '../../shared/input'
import { React, h } from '../../shared/react'
import type {
  ButtonHTMLAttributes,
  ForwardedRef,
  InputHTMLAttributes,
  ReactElement,
  ReactNode,
  RefAttributes
} from 'react'

export interface InputSwitchOwnProps {
  /** Text next to the switch. Unlike other fields it is not drawn above. */
  label?: ReactNode
}

export interface InputSwitchNativeProps {
  value?: string
}

export type InputSwitchProps = InputBaseProps<boolean, HTMLButtonElement, InputSwitchOwnProps> & {
  /** The native `value` that a form submits when on. Default "on". */
  nativeProps?: InputSwitchNativeProps
}

type InputSwitchClearedKey =
  | 'autoComplete'
  | 'placeholder'
  | 'readOnly'
  | 'required'

type InputSwitchNative = ButtonHTMLAttributes<HTMLButtonElement>

type InputSwitchPick = Pick<InputHTMLAttributes<HTMLButtonElement>, InputSwitchClearedKey>

// Includes the text-input attributes the button clears.
type InputSwitchButton = InputSwitchNative
  & RefAttributes<HTMLButtonElement>
  & InputSwitchPick

function InputSwitchField(
  props: InputSwitchProps,
  ref: ForwardedRef<HTMLButtonElement>
): ReactElement {
  const {
    defaultValue: defaultValueProp,
    disabled,
    label,
    locked,
    name,
    nativeProps,
    required,
    value: controlledValue,
    onValueChange
  } = props
  const defaultValue = Boolean(defaultValueProp)
  const id = inputId(props)
  const [isOn, setIsOn] = useControlled(controlledValue, defaultValue)
  const isFrozen = locked || disabled
  const nativeValue = nativeProps?.value

  function onClick(): void {
    if (isFrozen) {
      return
    }

    const next = !isOn

    setIsOn(next)
    onValueChange?.(next)
  }

  const attrs: InputSwitchButton = {
    ...inputAttrs(props, id, { type: 'button' }),
    ref,
    'aria-checked': isOn,
    'aria-required': required || undefined,
    autoComplete: undefined,
    className: 'gds-switch',
    name: undefined,
    placeholder: undefined,
    readOnly: undefined,
    required: undefined,
    role: 'switch',
    onClick: inputChain(props, 'onClick', onClick)
  }
  const row = h('div', { className: cx('gds-switch-row', disabled && 'is-disabled') },
    h('button', attrs,
      h('span', { className: 'gds-switch-thumb' })
    ),
    label && h('label', {
      className: 'gds-check-label',
      htmlFor: id
    },
      label
    )
  )
  const body = h(React.Fragment, null,
    row,
    isOn && inputHidden(name, nativeValue || 'on', disabled)
  )

  return inputWrap({
    ...props,
    label: null
  }, id, body)
}

const InputSwitch: InputComponent<InputSwitchProps, HTMLButtonElement> =
  inputField<boolean, HTMLButtonElement, InputSwitchProps>(InputSwitchField, {
    empty: false,
    pick: true
  })

Input.Switch = InputSwitch

export { InputSwitch }
