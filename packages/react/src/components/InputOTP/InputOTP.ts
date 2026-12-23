import { Input } from '../Input/Input'
import { useControlled } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { inputAttrs, inputCall, inputField, inputHidden, inputId, inputRef, inputWrap } from '../../shared/input'
import type { InputBaseProps, InputComponent, InputTextNative } from '../../shared/input'
import { React, h, useEffect, useRef } from '../../shared/react'
import type {
  ChangeEvent,
  FocusEvent,
  ForwardedRef,
  InputHTMLAttributes,
  KeyboardEvent,
  ReactElement,
  RefAttributes
} from 'react'

export interface InputOTPOwnProps {
  /** Splits the cells with a dash: 3 gives 123-456 */
  groupSize?: number
  /** Number of cells. Default 6 */
  length?: number
  /** Characters accepted. Default `numeric` */
  pattern?: 'alphanumeric' | 'numeric'
  onComplete?: (value: string) => void
}

export type InputOTPProps = InputBaseProps<string, HTMLInputElement, InputOTPOwnProps, InputTextNative>

type InputOTPCellAttrs = InputHTMLAttributes<HTMLInputElement>
  & RefAttributes<HTMLInputElement>
  & { 'data-testid'?: undefined }

function cleanInputOTP(text: string, isAlphanumeric: boolean): string {
  if (isAlphanumeric) {
    return text.replace(/[^0-9a-z]/gi, '').toUpperCase()
  }

  return text.replace(/\D/g, '')
}

function getInputOTPGroups(length: number, size: number): number[][] {
  const cells: number[] = []
  const groups: number[][] = []

  for (let index = 0; index < length; index++) {
    cells.push(index)
  }

  for (let start = 0; start < length; start += size) {
    groups.push(cells.slice(start, start + size))
  }

  return groups
}

function InputOTPField(
  props: InputOTPProps,
  ref: ForwardedRef<HTMLInputElement>
): ReactElement {
  const {
    defaultValue,
    disabled,
    error,
    groupSize,
    hint,
    label,
    length,
    locked,
    name,
    pattern,
    value: controlledValue,
    onComplete,
    onValueChange
  } = props
  const t = useT()
  const cellCount = length || 6
  const id = inputId(props)
  const isAlphanumeric = pattern === 'alphanumeric'
  const ariaLabel = props['aria-label']
  const [value, setValue] = useControlled(controlledValue, defaultValue || '')
  const cellRefs = useRef<(HTMLInputElement | null)[]>([])
  const firstRef = useRef<HTMLInputElement | null>(null)
  const setFirst = inputRef(ref, firstRef)
  const pendingRef = useRef<number | null>(null)
  const groups = getInputOTPGroups(cellCount, groupSize || cellCount)

  useEffect(() => {
    if (pendingRef.current !== null) {
      focusAt(pendingRef.current)
      pendingRef.current = null
    }
  }, [value])

  function update(text: string): void {
    const next = text.slice(0, cellCount)

    setValue(next)
    onValueChange?.(next)

    if (next.length === cellCount && onComplete) {
      onComplete(next)
    }
  }

  function focusAt(index: number): void {
    const lastIndex = Math.min(cellCount - 1, index)
    const cellIndex = Math.max(0, lastIndex)
    const element = cellIndex === 0 ? firstRef.current : cellRefs.current[cellIndex]

    if (element) {
      element.focus()
      element.select()
    }
  }

  function onCellChange(index: number, event: ChangeEvent<HTMLInputElement>): void {
    if (locked) {
      return
    }

    const typed = event.target.value
    const previousChar = value.charAt(index)
    let text = cleanInputOTP(typed, isAlphanumeric)

    if (!text) {
      if (!typed && previousChar) {
        update(value.slice(0, index) + value.slice(index + 1))
      }

      return
    }

    const hasPastedText = Boolean(previousChar) && text.length > 1
    const repeatsPreviousChar = text.charAt(0) === previousChar

    if (hasPastedText && repeatsPreviousChar) {
      text = text.slice(1)
    }

    const position = Math.min(index, value.length)

    pendingRef.current = position + text.length
    update(value.slice(0, position) + text + value.slice(position + text.length))
  }

  function onCellKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>): void {
    inputCall(props, 'onKeyDown', event)

    switch (event.key) {
      case 'Backspace':
        event.preventDefault()

        if (locked) {
          return
        }

        if (index < value.length) {
          update(value.slice(0, index) + value.slice(index + 1))
        } else if (index > 0) {
          pendingRef.current = index - 1
          update(value.slice(0, index - 1))
        }

        break

      case 'ArrowLeft':
        event.preventDefault()
        focusAt(index - 1)
        break

      case 'ArrowRight':
        event.preventDefault()
        focusAt(Math.min(index + 1, value.length))
        break
    }
  }

  function getLabel(): string | undefined {
    if (ariaLabel) {
      return ariaLabel
    }

    if (label) {
      return undefined
    }

    return t('otp.label')
  }

  function renderCell(index: number): ReactElement {
    const isFirst = index === 0

    function setCell(element: HTMLInputElement | null): void {
      cellRefs.current[index] = element
    }

    function onFocus(event: FocusEvent<HTMLInputElement>): void {
      if (index > value.length) {
        focusAt(value.length)
      } else {
        event.target.select()
      }

      inputCall(props, 'onFocus', event)
    }

    function onChange(event: ChangeEvent<HTMLInputElement>): void {
      onCellChange(index, event)
    }

    function onKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
      onCellKeyDown(index, event)
    }

    const attrs: InputOTPCellAttrs = {
      ...inputAttrs(props, id, { inputMode: isAlphanumeric ? 'text' : 'numeric' }),
      key: index,
      ref: isFirst ? setFirst : setCell,
      'aria-describedby': undefined,
      'aria-label': t('otp.character', {
        i: index + 1,
        n: cellCount
      }),
      autoComplete: isFirst ? 'one-time-code' : 'off',
      className: 'gds-input gds-otp-cell',
      'data-testid': undefined,
      id: isFirst ? id : undefined,
      name: undefined,
      placeholder: undefined,
      // These cells send focus back to the first empty one, so Tab would never get past them.
      tabIndex: index > value.length ? -1 : props.nativeProps?.tabIndex,
      value: value.charAt(index),
      onChange,
      onFocus,
      onKeyDown
    }

    return h('input', attrs)
  }

  function renderGroup(cells: number[], groupIndex: number): ReactElement {
    return h(React.Fragment, { key: groupIndex },
      groupIndex > 0 && h('span', {
        'aria-hidden': true,
        className: 'gds-otp-sep'
      }),
      h('div', { className: 'gds-otp-group' }, cells.map(renderCell))
    )
  }

  const hasDescription = Boolean(error || hint)
  const group = h('div', {
    'aria-describedby': hasDescription ? `${id}-d` : undefined,
    'aria-label': getLabel(),
    'aria-labelledby': !ariaLabel && label ? `${id}-label` : undefined,
    className: 'gds-otp',
    'data-testid': props['data-testid'],
    role: 'group'
  },
    groups.map(renderGroup),
    inputHidden(name, value, disabled)
  )

  return inputWrap(props, id, group)
}

const InputOTP: InputComponent<InputOTPProps, HTMLInputElement> =
  inputField<string, HTMLInputElement, InputOTPProps>(InputOTPField, { empty: '' })

Input.OTP = InputOTP

export { InputOTP }
