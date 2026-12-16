import { numberDecimals, numberParse, numberSeps } from '../../../../core/src/numbers'
import { IconButton } from '../IconButton/IconButton'
import { Input } from '../Input/Input'
import { useControlled } from '../../shared/hooks'
import { useLocale, useT } from '../../shared/i18n'
import {
  inputAddon,
  inputAttrs,
  inputCall,
  inputField,
  inputHidden,
  inputId,
  inputRef,
  inputWrap
} from '../../shared/input'
import type { InputAffixProps, InputBaseProps, InputTextNative, InputComponent } from '../../shared/input'
import { h, useEffect, useRef, useState } from '../../shared/react'
import type {
  ChangeEvent,
  FocusEvent,
  ForwardedRef,
  InputHTMLAttributes,
  KeyboardEvent,
  MouseEvent,
  PointerEvent,
  ReactElement,
  RefAttributes
} from 'react'
import type { IconName } from '../../../../core/src/icons'

export interface InputNumberOwnProps extends InputAffixProps {
  decrementLabel?: string
  incrementLabel?: string
  /** Format and parse locale. Defaults to the GridProvider locale, then "en-US". */
  locale?: string
  max?: number
  min?: number
  /** Fixed decimal places. Default: the decimals of `step` */
  precision?: number
  /** Default 1 */
  step?: number
}

export type InputNumberProps = InputBaseProps<number | null, HTMLInputElement, InputNumberOwnProps, InputTextNative>

function isInputNumber(value: number | null | undefined): value is number {
  return value !== undefined && value !== null
}

function InputNumberField(
  props: InputNumberProps,
  ref: ForwardedRef<HTMLInputElement>
): ReactElement {
  const {
    decrementLabel,
    defaultValue: defaultValueProp,
    disabled,
    incrementLabel,
    locale: localeProp,
    locked,
    max,
    min,
    name,
    precision,
    prefix,
    step: stepProp,
    suffix,
    value: controlledValue,
    onValueChange
  } = props
  const defaultValue = defaultValueProp ?? null
  const t = useT()
  const id = inputId(props)
  const step = stepProp || 1
  const locale = useLocale(localeProp) || 'en-US'
  const digits = precision ?? numberDecimals(step)
  const [value, setValue] = useControlled(controlledValue, defaultValue)
  const separators = numberSeps(locale)
  const [text, setText] = useState(() => format(value))
  const isEditingRef = useRef(false)
  const currentRef = useRef(value)
  const ownRef = useRef<HTMLInputElement | null>(null)
  const delayRef = useRef(0)
  const tickRef = useRef(0)
  const setRef = inputRef(ref, ownRef)
  const isFrozen = locked || disabled
  const isAtMin = isInputNumber(value) && isInputNumber(min) && value <= min
  const isAtMax = isInputNumber(value) && isInputNumber(max) && value >= max

  currentRef.current = value

  useEffect(() => {
    if (!isEditingRef.current) {
      setText(format(value))
    }
  }, [value, locale, precision, step])

  useEffect(() => stopRepeat, [])

  function format(target: number | null | undefined): string {
    if (target === null || target === undefined) {
      return ''
    }

    return new Intl.NumberFormat(locale, {
      maximumFractionDigits: precision ?? Math.max(digits, 10),
      minimumFractionDigits: precision ?? 0
    }).format(target)
  }

  function clampValue(target: number): number {
    const lowerBound = Math.max(min ?? -Infinity, target)

    return Math.min(max ?? Infinity, lowerBound)
  }

  function snap(target: number): number {
    return Number(target.toFixed(digits))
  }

  function emit(next: number | null): boolean {
    if (next === currentRef.current) {
      return false
    }

    currentRef.current = next
    setValue(next)
    onValueChange?.(next)

    return true
  }

  function stepBy(count: number): boolean {
    const snapped = snap((currentRef.current ?? 0) + count * step)
    const next = clampValue(snapped)
    const hasChanged = emit(next)

    setText(format(next))

    return hasChanged
  }

  function stopRepeat(): void {
    clearTimeout(delayRef.current)
    clearInterval(tickRef.current)
  }

  function onStepStart(direction: number, event: PointerEvent<HTMLElement>): void {
    const isPrimaryButton = event.button === 0

    if (!isPrimaryButton || isFrozen) {
      return
    }

    function onTick(): void {
      if (!stepBy(direction)) {
        stopRepeat()
      }
    }

    function onDelay(): void {
      tickRef.current = setInterval(onTick, 60)
    }

    event.currentTarget.setPointerCapture?.(event.pointerId)
    ownRef.current?.focus()
    stopRepeat()
    stepBy(direction)
    delayRef.current = setTimeout(onDelay, 400)
  }

  function onTextChange(event: ChangeEvent<HTMLInputElement>): void {
    if (locked) {
      return
    }

    const typed = event.target.value
    const parsed = numberParse(typed, separators)

    setText(typed)

    if (parsed === null) {
      emit(null)
    } else if (!Number.isNaN(parsed)) {
      emit(parsed)
    }
  }

  function onFocus(event: FocusEvent<HTMLInputElement>): void {
    isEditingRef.current = true
    inputCall(props, 'onFocus', event)
  }

  function onBlur(event: FocusEvent<HTMLInputElement>): void {
    isEditingRef.current = false

    if (!locked) {
      const parsed = numberParse(text, separators)

      if (parsed === null) {
        emit(null)
        setText('')
      } else if (Number.isNaN(parsed)) {
        setText(format(currentRef.current))
      } else {
        const target = isInputNumber(precision) ? snap(parsed) : parsed
        const next = clampValue(target)

        emit(next)
        setText(format(next))
      }
    }

    inputCall(props, 'onBlur', event)
  }

  function getEdge(key: string): number | undefined {
    if (key === 'Home') {
      return min ?? undefined
    }

    if (key === 'End') {
      return max ?? undefined
    }

    return undefined
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    inputCall(props, 'onKeyDown', event)

    if (locked || event.altKey || event.ctrlKey || event.metaKey) {
      return
    }

    const key = event.key
    const isUp = key === 'ArrowUp' || key === 'PageUp'
    const isStep = isUp || key === 'ArrowDown' || key === 'PageDown'

    if (isStep) {
      const direction = isUp ? 1 : -1
      const amount = key.charAt(0) === 'P' ? 10 : 1

      event.preventDefault()
      stepBy(direction * amount)

      return
    }

    const edge = getEdge(key)

    if (edge === undefined) {
      return
    }

    event.preventDefault()
    emit(edge)
    setText(format(edge))
  }

  function renderStepper(
    direction: number,
    icon: IconName,
    label: string,
    isOff: boolean
  ): ReactElement {
    function onMouseDown(event: MouseEvent<HTMLElement>): void {
      event.preventDefault()
    }

    function onPointerDown(event: PointerEvent<HTMLElement>): void {
      onStepStart(direction, event)
    }

    function onClick(event: MouseEvent<HTMLElement>): void {
      const isKeyboardClick = event.detail === 0

      if (isKeyboardClick && !isOff && !locked) {
        stepBy(direction)
      }
    }

    return h(IconButton, {
      'aria-disabled': isOff || locked || undefined,
      'aria-label': label,
      className: 'gds-num-btn',
      disabled,
      icon,
      tabIndex: -1,
      onClick,
      onLostPointerCapture: stopRepeat,
      onMouseDown,
      onPointerCancel: stopRepeat,
      onPointerDown,
      onPointerUp: stopRepeat
    })
  }

  const attrs: InputHTMLAttributes<HTMLInputElement> & RefAttributes<HTMLInputElement> = {
    ...inputAttrs(props, id, {
      autoComplete: 'off',
      inputMode: 'decimal',
      type: 'text'
    }),
    ref: setRef,
    'aria-valuemax': max,
    'aria-valuemin': min,
    'aria-valuenow': value ?? undefined,
    'aria-valuetext': isInputNumber(value) ? format(value) : undefined,
    className: 'gds-input gds-num-input',
    name: undefined,
    role: 'spinbutton',
    value: text,
    onBlur,
    onChange: onTextChange,
    onFocus,
    onKeyDown
  }

  const control = h('div', { className: 'gds-num' },
    renderStepper(-1, 'remove', decrementLabel || t('numberInput.decrease'), isAtMin),
    prefix && inputAddon(prefix),
    h('input', attrs),
    suffix && inputAddon(suffix),
    renderStepper(1, 'add', incrementLabel || t('numberInput.increase'), isAtMax),
    inputHidden(name, value, disabled)
  )

  return inputWrap(props, id, control)
}

const InputNumber: InputComponent<InputNumberProps, HTMLInputElement> =
  inputField<number | null, HTMLInputElement, InputNumberProps>(InputNumberField, { empty: null })

Input.Number = InputNumber

export { InputNumber }
