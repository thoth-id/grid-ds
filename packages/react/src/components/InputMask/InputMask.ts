import { BR_TOKENS, brClean, brFormat, brResolve, brSlots, brToken } from '../../../../core/src/brazil'
import { maskCaret, maskDef } from '../../../../core/src/masks'
import { Input } from '../Input/Input'
import { MasksCtx } from '../../shared/brazil'
import { useControlled, useIsoLayoutEffect } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import {
  inputAttrs,
  inputBox,
  inputCall,
  inputField,
  inputHidden,
  inputId,
  inputRef,
  inputReport,
  inputWrap
} from '../../shared/input'
import type { InputAffixProps, InputTextNative, InputTextProps, InputComponent } from '../../shared/input'
import { React, h, useRef, useState } from '../../shared/react'
import type {
  ChangeEvent,
  FocusEvent,
  ForwardedRef,
  InputHTMLAttributes,
  ReactElement,
  RefAttributes
} from 'react'

/** Augment this in your app to list your masks in the IDE: `interface Register { masks: typeof masks }` */
export interface Register {}

export type RegisteredMasks = Register extends { masks: infer M } ? M : Record<never, never>

export type InputMaskName =
  | keyof RegisteredMasks
  | 'cep'
  | 'cnpj'
  | 'cpf'
  | 'phone'

export type InputMaskDefinition =
  | InputMaskName
  | (string & Record<never, never>)
  | ((raw: string) => string)

export interface InputMaskOwnProps extends InputAffixProps {
  defaultValue?: string
  /**
   * A registered name, a preset (`cpf`, `cnpj`, `phone`, `cep`) or a one-off mask: `0` digit, `A`
   * letter, `*` letter or digit, any other character is a fixed separator. A function picks the
   * mask from the raw value.
   */
  mask: InputMaskDefinition
  /** Rewrites the typed or pasted text before it is masked */
  sanitize?: (text: string, pasted: boolean) => string
  /** Upper-case every letter typed */
  uppercase?: boolean
  /** Raw value, without separators */
  value?: string
  onValueChange?: (raw: string) => void
}

export type InputMaskProps = InputTextProps<HTMLInputElement, InputMaskOwnProps, InputTextNative>

function getInputMaskType(event: ChangeEvent<HTMLInputElement>): string {
  const native = event.nativeEvent

  if (!('inputType' in native)) {
    return ''
  }

  const {
    inputType
  } = native

  if (typeof inputType === 'string') {
    return inputType
  }

  return ''
}

function getInputMaskError(found: true | string, isVisible: boolean): string | undefined {
  if (typeof found === 'string' && isVisible) {
    return found
  }

  return undefined
}

function InputMaskField(
  props: InputMaskProps,
  ref: ForwardedRef<HTMLInputElement>
): ReactElement {
  const {
    defaultValue: defaultValueProp,
    disabled,
    locked,
    mask: maskDefinition,
    name,
    sanitize: sanitizeProp,
    uppercase,
    value: controlledValue,
    onValueChange
  } = props
  const defaultValue = defaultValueProp ?? ''
  const id = inputId(props)
  const t = useT()
  const definition = maskDef(maskDefinition, React.useContext(MasksCtx))
  const {
    mask,
    tokens
  } = definition
  const isUpper = Boolean(uppercase ?? definition.uppercase)
  const sanitize = sanitizeProp || definition.sanitize
  const [value, setValue] = useControlled(controlledValue, defaultValue)
  const [tick, setTick] = useState(0)
  const [isBlurred, setIsBlurred] = useState(false)
  const caretRef = useRef<number | null>(null)
  const ownRef = useRef<HTMLInputElement | null>(null)
  const setRef = inputRef(ref, ownRef)
  const raw = brClean(mask, String(value ?? ''), isUpper, tokens)
  const emptyMask = brResolve(mask, '')
  const rawMask = brResolve(mask, raw)
  const emptySlots = brSlots(emptyMask, tokens)
  const rawSlots = brSlots(rawMask, tokens)
  const isDigitsOnly = emptySlots.every((slot) => brToken(tokens, slot) === BR_TOKENS['0'])
  const isFull = raw.length >= rawSlots.length
  let found: true | string = true

  if (raw && !locked && definition.validate) {
    found = definition.validate(raw, t)
  }

  inputReport(props, typeof found === 'string' ? found : '')

  const error = props.error || getInputMaskError(found, isBlurred || isFull)

  useIsoLayoutEffect(() => {
    const element = ownRef.current
    const caret = caretRef.current

    const isFocused = document.activeElement === element

    if (caret !== null && element && isFocused) {
      element.setSelectionRange(caret, caret)
    }

    caretRef.current = null
  })

  function onChange(event: ChangeEvent<HTMLInputElement>): void {
    if (locked) {
      return
    }

    const element = event.target
    const text = element.value
    const type = getInputMaskType(event)
    const isPaste = type === 'insertFromPaste' || type === 'insertFromDrop'
    const clean = sanitize ? sanitize(text, isPaste) : text
    let next = brClean(mask, clean, isUpper, tokens)
    let position = next.length

    if (clean === text) {
      const before = text.slice(0, element.selectionStart ?? 0)

      position = brClean(mask, before, isUpper, tokens).length

      // Deleting only a separator leaves the raw value as is: remove the digit next to it instead.
      const isSame = next === raw
      const isBackspace = isSame && type === 'deleteContentBackward' && position > 0
      const isDelete = isSame && type === 'deleteContentForward' && position < raw.length

      if (isBackspace) {
        next = raw.slice(0, position - 1) + raw.slice(position)
        position--
      } else if (isDelete) {
        next = raw.slice(0, position) + raw.slice(position + 1)
      }
    }

    caretRef.current = maskCaret(mask, next, position, tokens)
    setTick(tick + 1)
    inputCall(props, 'onChange', event)

    if (next === raw) {
      return
    }

    setValue(next)
    onValueChange?.(next)
  }

  function onBlur(event: FocusEvent<HTMLInputElement>): void {
    setIsBlurred(true)
    props.onBlur?.(event)
  }

  const hostProps: InputMaskProps = {
    ...props,
    error,
    onBlur
  }
  const formatted = brFormat(mask, raw, isUpper, tokens)
  const attrs: InputHTMLAttributes<HTMLInputElement> & RefAttributes<HTMLInputElement> = {
    ...inputAttrs(hostProps, id, {
      autoCapitalize: isUpper ? 'characters' : undefined,
      inputMode: isDigitsOnly ? 'numeric' : undefined,
      placeholder: definition.placeholder,
      type: 'text'
    }),
    ref: setRef,
    className: 'gds-input',
    name: undefined,
    value: formatted,
    onChange
  }
  const input = h('input', attrs)
  const body = h(React.Fragment, null,
    inputBox(hostProps, input),
    inputHidden(name, raw, disabled)
  )

  return inputWrap(hostProps, id, body, 'gds-masked')
}

const InputMask: InputComponent<InputMaskProps, HTMLInputElement> =
  inputField<string, HTMLInputElement, InputMaskProps>(InputMaskField, { empty: '' })

Input.Mask = InputMask

export { InputMask }
