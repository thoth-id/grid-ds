import { inputField, inputText } from '../../shared/input'
import type { InputAffixProps, InputTextNative, InputTextProps } from '../../shared/input'
import type { InputCheckbox } from '../InputCheckbox/InputCheckbox'
import type { InputChoice } from '../InputChoice/InputChoice'
import type { InputColor } from '../InputColor/InputColor'
import type { InputCombobox } from '../InputCombobox/InputCombobox'
import type { InputDate } from '../InputDate/InputDate'
import type { InputDateRange } from '../InputDateRange/InputDateRange'
import type { InputEmail } from '../InputEmail/InputEmail'
import type { InputFile } from '../InputFile/InputFile'
import type { InputMask } from '../InputMask/InputMask'
import type { InputMultiSelect } from '../InputMultiSelect/InputMultiSelect'
import type { InputNumber } from '../InputNumber/InputNumber'
import type { InputOTP } from '../InputOTP/InputOTP'
import type { InputPassword } from '../InputPassword/InputPassword'
import type { InputPhoto } from '../InputPhoto/InputPhoto'
import type { InputRadio } from '../InputRadio/InputRadio'
import type { InputSearch } from '../InputSearch/InputSearch'
import type { InputSelect } from '../InputSelect/InputSelect'
import type { InputSlider } from '../InputSlider/InputSlider'
import type { InputSwitch } from '../InputSwitch/InputSwitch'
import type { InputTel } from '../InputTel/InputTel'
import type { InputTextArea } from '../InputTextArea/InputTextArea'
import type { InputTime } from '../InputTime/InputTime'
import type { InputUrl } from '../InputUrl/InputUrl'
import type { ForwardedRef, ForwardRefExoticComponent, ReactElement, RefAttributes } from 'react'

export interface InputOwnProps extends InputAffixProps {
  maxLength?: number
  minLength?: number
}

export type InputProps = InputTextProps<HTMLInputElement, InputOwnProps, InputTextNative>

function InputField(
  props: InputProps,
  ref: ForwardedRef<HTMLInputElement>
): ReactElement {
  return inputText(props, ref, { attrs: { type: 'text' } })
}

const InputBase = inputField<string, HTMLInputElement, InputProps>(InputField, { empty: '' })

/** The variations attached to Input, so `Input.Email` and the like work next to `<Input />`. */
export interface InputNamespace {
  Checkbox: typeof InputCheckbox
  Choice: typeof InputChoice
  Color: typeof InputColor
  Combobox: typeof InputCombobox
  Date: typeof InputDate
  DateRange: typeof InputDateRange
  Email: typeof InputEmail
  File: typeof InputFile
  Mask: typeof InputMask
  MultiSelect: typeof InputMultiSelect
  Number: typeof InputNumber
  OTP: typeof InputOTP
  Password: typeof InputPassword
  Photo: typeof InputPhoto
  Radio: typeof InputRadio
  Search: typeof InputSearch
  Select: typeof InputSelect
  Slider: typeof InputSlider
  Switch: typeof InputSwitch
  Tel: typeof InputTel
  TextArea: typeof InputTextArea
  Time: typeof InputTime
  Url: typeof InputUrl
}

// Each variation file assigns its member (`Input.Email = InputEmail`).
// index.ts loads every variation before anything renders.
const Input = InputBase as ForwardRefExoticComponent<InputProps & RefAttributes<HTMLInputElement>> & InputNamespace

export { Input }
