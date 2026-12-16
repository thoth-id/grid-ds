import { Input } from '../Input/Input'
import { useControlled } from '../../shared/hooks'
import { inputAttrs, inputCall, inputChain, inputField, inputId, inputLockKeys, inputWrap } from '../../shared/input'
import type { InputBaseProps, InputTextNative } from '../../shared/input'
import { React, h } from '../../shared/react'
import type {
  ChangeEvent,
  CSSProperties,
  ForwardedRef,
  ForwardRefExoticComponent,
  KeyboardEvent,
  MouseEvent,
  ReactElement,
  ReactNode,
  RefAttributes
} from 'react'

export interface InputSliderOwnProps {
  /** Changes how the value is shown */
  format?: (value: number) => ReactNode
  max?: number
  min?: number
  /** Shows the value above the track, on the right. Default true. */
  showValue?: boolean
  /** Default 1 */
  step?: number
}

export type InputSliderProps = InputBaseProps<number, HTMLInputElement, InputSliderOwnProps, InputTextNative>

function getInputSliderEmpty(props: InputSliderProps): number {
  return props.min ?? 0
}

function InputSliderField(
  props: InputSliderProps,
  ref: ForwardedRef<HTMLInputElement>
): ReactElement {
  const {
    defaultValue,
    format,
    label,
    locked,
    max: maxProp,
    min: minProp,
    nativeProps,
    showValue: showValueProp,
    step,
    value: controlledValue,
    onValueChange
  } = props
  const max = maxProp ?? 100
  const min = minProp ?? 0
  const shouldShowValue = showValueProp !== false
  const id = inputId(props)
  const [value, setValue] = useControlled(controlledValue, defaultValue ?? min)
  const percent = max > min ? (value - min) / (max - min) * 100 : 0
  const style: CSSProperties & { '--p': string } = { '--p': `${percent}%` }
  const onNativeMouseDown = nativeProps?.onMouseDown
  const head = (label || shouldShowValue) && h('div', { className: 'gds-slider-head' },
    label && h('label', {
      className: 'gds-label',
      htmlFor: id
    }, label),
    shouldShowValue && h('output', {
      className: 'gds-slider-val',
      htmlFor: id
    }, format ? format(value) : value)
  )

  function onChange(event: ChangeEvent<HTMLInputElement>): void {
    if (locked) {
      return
    }

    const next = Number(event.target.value)

    setValue(next)
    onValueChange?.(next)
  }

  function onMouseDown(event: MouseEvent<HTMLInputElement>): void {
    onNativeMouseDown?.(event)

    if (!event.defaultPrevented && locked) {
      event.preventDefault()
      event.currentTarget.focus()
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    inputCall(props, 'onKeyDown', event)

    if (locked) {
      inputLockKeys(event)
    }
  }

  const input = h('input', {
    ...inputAttrs(props, id),
    ref,
    'aria-valuetext': format ? String(format(value)) : undefined,
    autoComplete: undefined,
    className: 'gds-slider',
    max,
    min,
    placeholder: undefined,
    readOnly: undefined,
    required: undefined,
    step: step || 1,
    style,
    type: 'range',
    value,
    onChange: inputChain(props, 'onChange', onChange),
    onKeyDown,
    onMouseDown
  })

  return inputWrap({
    ...props,
    label: null
  }, id, h(React.Fragment, null, head, input))
}

const InputSlider: ForwardRefExoticComponent<InputSliderProps & RefAttributes<HTMLInputElement>> =
  inputField<number, HTMLInputElement, InputSliderProps>(InputSliderField, {
    empty: getInputSliderEmpty,
    pick: true
  })

Input.Slider = InputSlider

export { InputSlider }
