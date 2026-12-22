import { Input } from '../Input/Input'
import { checkGroup } from '../../shared/check'
import type { CheckGroupHost, CheckGroupOwnProps } from '../../shared/check'
import { useControlled } from '../../shared/hooks'
import { inputField } from '../../shared/input'
import type { InputBaseProps, InputComponent } from '../../shared/input'
import type {
  ForwardedRef,
  HTMLAttributes,
  ReactElement
} from 'react'

export interface InputRadioOwnProps extends CheckGroupOwnProps {
  /** Direction of `layout="list"`. Default `vertical`. */
  orientation?: 'horizontal' | 'vertical'
}

type InputRadioNative = HTMLAttributes<HTMLFieldSetElement>

export type InputRadioProps = InputBaseProps<
  string | null,
  HTMLInputElement,
  InputRadioOwnProps,
  InputRadioNative
>

type InputRadioHost = CheckGroupHost<string | null>

function InputRadioField(
  props: InputRadioHost,
  ref: ForwardedRef<HTMLInputElement>
): ReactElement {
  const {
    defaultValue: defaultValueProp,
    value: controlledValue,
    onValueChange
  } = props
  const defaultValue = defaultValueProp ?? null
  const [value, setValue] = useControlled(controlledValue, defaultValue)

  function toggle(optionValue: string): void {
    setValue(optionValue)
    onValueChange?.(optionValue)
  }

  return checkGroup(props, ref, {
    isOn: (optionValue) => optionValue === value,
    multiple: false,
    toggle
  })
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
