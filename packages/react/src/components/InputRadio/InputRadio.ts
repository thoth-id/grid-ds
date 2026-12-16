import { cx } from '../../../../core/src/utils'
import { Input } from '../Input/Input'
import type { InputOption } from '../InputSelect/InputSelect'
import { useControlled } from '../../shared/hooks'
import {
  inputCall,
  inputField,
  inputGroupAttrs,
  inputGroupStop,
  inputId,
  inputLockKeys,
  inputWrap
} from '../../shared/input'
import type { InputBaseProps, InputComponent } from '../../shared/input'
import { h, useId } from '../../shared/react'
import type {
  ForwardedRef,
  HTMLAttributes,
  KeyboardEvent,
  ReactElement,
  ReactNode
} from 'react'

export interface InputRadioOwnProps {
  /** Legend of the group */
  label?: ReactNode
  options: InputOption[]
  orientation?: 'horizontal' | 'vertical'
}

type InputRadioNative = HTMLAttributes<HTMLFieldSetElement>

export type InputRadioProps = InputBaseProps<
  string | null,
  HTMLInputElement,
  InputRadioOwnProps,
  InputRadioNative
>

// The helpers type the native props and events by the element of the ref, so
// the fieldset is typed as that element too.
type InputRadioHostNative = HTMLAttributes<HTMLInputElement>

type InputRadioHost = Omit<InputRadioProps, 'nativeProps'> & {
  nativeProps?: InputRadioHostNative
}

function InputRadioField(
  props: InputRadioHost,
  ref: ForwardedRef<HTMLInputElement>
): ReactElement {
  const {
    autoFocus,
    defaultValue: defaultValueProp,
    disabled,
    label,
    locked,
    name,
    options: optionsProp,
    orientation,
    required,
    value: controlledValue,
    onValueChange
  } = props
  const defaultValue = defaultValueProp ?? null
  const options = optionsProp || []
  const id = inputId(props)
  const autoName = useId()
  const groupName = name || autoName
  const [value, setValue] = useControlled(controlledValue, defaultValue)
  const stop = inputGroupStop(options, (optionValue) => optionValue === value)
  const isFrozen = locked || disabled

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    inputCall(props, 'onKeyDown', event)

    if (locked) {
      inputLockKeys(event)
    }
  }

  function renderOption(option: InputOption, index: number): ReactElement {
    const isDisabled = option.disabled || disabled
    const isStop = index === stop

    function onChange(): void {
      if (isFrozen) {
        return
      }

      setValue(option.value)
      onValueChange?.(option.value)
    }

    return h('label', {
      key: option.value,
      className: cx('gds-check', isDisabled && 'is-disabled')
    },
      h('input', {
        ref: isStop ? ref : undefined,
        autoFocus: isStop ? autoFocus : undefined,
        checked: value === option.value,
        className: 'gds-check-input',
        disabled: isDisabled || undefined,
        name: groupName,
        type: 'radio',
        value: option.value,
        onChange
      }),
      h('span', {
        'aria-hidden': true,
        className: 'gds-radio-dot'
      }),
      h('span', { className: 'gds-check-label' }, option.label)
    )
  }

  const group = h<InputRadioHostNative, HTMLInputElement>('fieldset', {
    ...inputGroupAttrs(props, id),
    'aria-readonly': locked || undefined,
    'aria-required': required || undefined,
    className: cx('gds-radios', orientation === 'horizontal' && 'is-row'),
    role: 'radiogroup',
    onKeyDown
  },
    label && h('legend', { className: 'gds-label' }, label),
    options.map(renderOption)
  )

  return inputWrap({
    ...props,
    label: null
  }, id, group)
}

const InputRadio = inputField<string | null, HTMLInputElement, InputRadioHost>(
  InputRadioField,
  {
    empty: null,
    pick: true
  }
) as InputComponent<InputRadioProps, HTMLInputElement>

Input.Radio = InputRadio

export { InputRadio }
