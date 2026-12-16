import { Input } from '../Input/Input'
import { inputField, inputText } from '../../shared/input'
import type { InputTextProps } from '../../shared/input'
import type {
  ForwardedRef,
  ForwardRefExoticComponent,
  ReactElement,
  RefAttributes,
  TextareaHTMLAttributes
} from 'react'

export interface InputTextAreaOwnProps {
  maxLength?: number
  minLength?: number
}

export type InputTextAreaProps = InputTextProps<
  HTMLTextAreaElement,
  InputTextAreaOwnProps,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>

function InputTextAreaField(
  props: InputTextAreaProps,
  ref: ForwardedRef<HTMLTextAreaElement>
): ReactElement {
  return inputText(props, ref, {
    attrs: { rows: 4 },
    cls: 'gds-textarea',
    tag: 'textarea'
  })
}

const InputTextArea: ForwardRefExoticComponent<InputTextAreaProps & RefAttributes<HTMLTextAreaElement>> =
  inputField<string, HTMLTextAreaElement, InputTextAreaProps>(InputTextAreaField, { empty: '' })

Input.TextArea = InputTextArea

export { InputTextArea }
