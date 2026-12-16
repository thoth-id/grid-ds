import { cx } from '../../../core/src/utils'
import { Field } from './field'
import type { FieldTexts } from './field'
import { FormCtx, useFormField } from './forms'
import type { FormEntry, FormRules, FormValidateResult, FormValues } from './forms'
import { useControlled } from './hooks'
import { useT } from './i18n'
import { React, h, useId, useRef, useState } from './react'
import type { Size } from './types'
import type {
  ChangeEvent as ReactChangeEvent,
  ChangeEventHandler,
  CSSProperties,
  FocusEvent as ReactFocusEvent,
  FocusEventHandler,
  ForwardedRef,
  ForwardRefExoticComponent,
  HTMLAttributes,
  InputHTMLAttributes,
  KeyboardEvent as ReactKeyboardEvent,
  KeyboardEventHandler,
  MouseEvent as ReactMouseEvent,
  PropsWithoutRef,
  ReactElement,
  ReactNode,
  RefAttributes
} from 'react'

export type InputSize = Size

/** Props every Input variation takes at the top level. `V` is the value type, `E` the native element. */
export interface InputCommonProps<V, E extends HTMLElement> extends FieldTexts {
  'aria-label'?: string
  autoComplete?: string
  autoFocus?: boolean
  /** Goes to the outer wrapper */
  className?: string
  'data-testid'?: string
  defaultValue?: V
  disabled?: boolean
  id?: string
  /**
   * Value locked: no edit border, neutral background.
   * Still focusable, selectable and submitted; ignores every change.
   */
  locked?: boolean
  /** Binds the field to Form and to a plain HTML form */
  name?: string
  placeholder?: string
  required?: boolean
  /** Same scale as Button. `md` follows the density. */
  size?: InputSize
  /** Goes to the outer wrapper */
  style?: CSSProperties
  /**
   * Inside a Form, with a `name`: returns the error message or nothing when valid, and may return a promise
   * (it runs 300ms after the last change, at once on blur and submit). Ignored outside a Form.
   */
  validate?: (value: V, values: FormValues) => FormValidateResult | Promise<FormValidateResult>
  /** Controls the field. Without it the field keeps its own state from `defaultValue`. */
  value?: V
  onBlur?: FocusEventHandler<E>
  onFocus?: FocusEventHandler<E>
  onKeyDown?: KeyboardEventHandler<E>
  onValueChange?: (value: V) => void
}

/** Adornments of the variations that draw a text box */
export interface InputAffixProps {
  prefix?: ReactNode
  suffix?: ReactNode
}

/**
 * `X` holds the props of one variation (they may replace common ones). `N` is the native attributes of the element:
 * `nativeProps` omits every top-level key, so repeating a top-level prop inside it is a type error.
 */
type InputCommonOwn<V, E extends HTMLElement, X extends object> = Omit<InputCommonProps<V, E>, keyof X>

type InputCommonKeys<V, E extends HTMLElement> = keyof InputCommonProps<V, E>

export type InputBaseProps<
  V,
  E extends HTMLElement,
  X extends object = Record<never, never>,
  N extends object = HTMLAttributes<E>
> = InputCommonOwn<V, E, X> & X & {
  /** Rare native props: inputMode, enterKeyHint, pattern, form, tabIndex, other aria-* and data-*... */
  nativeProps?: Omit<
    N,
    | InputCommonKeys<V, E>
    | keyof X
    | 'checked'
    | 'children'
    | 'dangerouslySetInnerHTML'
    | 'defaultChecked'
    | 'defaultValue'
    | 'onChange'
    | 'prefix'
    | 'readOnly'
    | 'suffix'
    | 'value'
  >
}

/** Text variations also take the native change event */
export type InputTextProps<
  E extends HTMLElement,
  X extends object = Record<never, never>,
  N extends object = HTMLAttributes<E>
> = InputBaseProps<string, E, X & { onChange?: ChangeEventHandler<E> }, N>

/** Native attributes of the text input variations (the element type is fixed by each variation) */
export type InputTextNative = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>

interface InputEvents<E extends HTMLElement> {
  onBlur: ReactFocusEvent<E>
  onChange: ReactChangeEvent<E>
  onClick: ReactMouseEvent<E>
  onFocus: ReactFocusEvent<E>
  onKeyDown: ReactKeyboardEvent<E>
}

type InputHandlerName = keyof InputEvents<HTMLElement>

type InputHandlers<E extends HTMLElement> = {
  [K in InputHandlerName]?: (event: InputEvents<E>[K]) => void
}

export interface InputHostNativeProps<E extends HTMLElement> extends InputHandlers<E> {
  'aria-describedby'?: string
}

export interface InputHostExtras<E extends HTMLElement> {
  formEntry?: FormEntry
  max?: number | string
  maxLength?: number
  min?: number | string
  minLength?: number
  nativeProps?: InputHostNativeProps<E>
}

/** The props the helpers of this file read, on top of InputCommonProps. A variation passes its own props. */
export type InputHost<V, E extends HTMLElement> =
  & InputCommonProps<V, E>
  & InputAffixProps
  & InputHandlers<E>
  & InputHostExtras<E>

type InputWrapSource = InputCommonProps<unknown, HTMLElement>

type InputWrapProps = Pick<
  InputWrapSource,
  'className' | 'error' | 'hint' | 'label' | 'locked' | 'size' | 'style'
>

type InputAttrs = Record<string, unknown>

/** Where a text variation hands its state to the lead, trail and keydown hooks of inputText. */
export interface InputTextCtx {
  focus: () => void
  set: (value: string) => void
  value: string
}

export interface InputTextConfig<E extends HTMLInputElement | HTMLTextAreaElement> {
  /** Default attributes of the element */
  attrs?: InputAttrs
  /** Format check: false shows `message` once the field is blurred */
  check?: (value: string) => boolean
  cls?: string
  keydown?: (event: ReactKeyboardEvent<E>, ctx: InputTextCtx) => void
  lead?: (ctx: InputTextCtx) => ReactNode
  message?: string
  tag?: 'input' | 'textarea'
  trail?: (ctx: InputTextCtx) => ReactNode
  wrap?: string
}

export interface InputFieldConfig<V, P> {
  /** The empty value (or a function of the props) a Form starts the field with */
  empty?: V | ((props: P) => V)
  /** A control without typing, whose error shows on change */
  pick?: boolean
}

export interface InputGroupOption<T> {
  disabled?: boolean
  value: T
}

export interface InputRuleProps<V> {
  max?: number | string
  maxLength?: number
  min?: number | string
  minLength?: number
  required?: boolean | string
  validate?: (value: V, values: FormValues) => FormValidateResult | Promise<FormValidateResult>
}

function inputId(props: { id?: string }): string {
  const autoId = useId()

  return props.id || autoId
}

function omitUndefinedAttrs(source: InputAttrs): InputAttrs {
  const result: InputAttrs = {}

  for (const [key, value] of Object.entries(source)) {
    if (value !== undefined) {
      result[key] = value
    }
  }

  return result
}

// Calls the nativeProps handler, then the top-level one, for components that own the event.
function inputCall<V, E extends HTMLElement, K extends InputHandlerName>(
  props: InputHost<V, E>,
  name: K,
  event: InputEvents<E>[K]
): void {
  const top: InputHandlers<E> = props
  const native: InputHandlers<E> = props.nativeProps ?? {}
  const nativeHandler = native[name]
  const ownHandler = top[name]

  nativeHandler?.(event)
  ownHandler?.(event)
}

function getInputHandler<V, E extends HTMLElement, K extends InputHandlerName>(
  props: InputHost<V, E>,
  name: K
): ((event: InputEvents<E>[K]) => void) | undefined {
  const top: InputHandlers<E> = props
  const native: InputHandlers<E> = props.nativeProps ?? {}

  if (!top[name] && !native[name]) {
    return undefined
  }

  function onEvent(event: InputEvents<E>[K]): void {
    inputCall(props, name, event)
  }

  return onEvent
}

// Handler that runs the nativeProps one first and skips handler when it called preventDefault.
function inputChain<V, E extends HTMLElement, K extends InputHandlerName>(
  props: InputHost<V, E>,
  name: K,
  handler: (event: InputEvents<E>[K]) => void
): (event: InputEvents<E>[K]) => void {
  const native: InputHandlers<E> = props.nativeProps ?? {}

  function onEvent(event: InputEvents<E>[K]): void {
    const nativeHandler = native[name]

    nativeHandler?.(event)

    if (!event.defaultPrevented) {
      handler(event)
    }
  }

  return onEvent
}

const INPUT_KEYS_MOVE = [
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
  'PageUp',
  'PageDown',
  ' '
]

// Blocks the keys that change the value of a locked control, and nothing else
// (copy, find, reload, Tab, Escape and Enter go through).
function inputLockKeys(event: ReactKeyboardEvent<HTMLElement>, hasTypeahead?: boolean): void {
  if (event.ctrlKey || event.metaKey || event.altKey) {
    return
  }

  const isMoveKey = INPUT_KEYS_MOVE.includes(event.key)
  const isTypeKey = Boolean(hasTypeahead) && event.key.length === 1

  if (isMoveKey || isTypeKey) {
    event.preventDefault()
  }
}

// Ids of the hint or error text plus the ones passed in nativeProps, space separated, no duplicates.
function getInputDescribedBy<V, E extends HTMLElement>(
  props: InputHost<V, E>,
  id: string
): string | undefined {
  const nativeIds = props.nativeProps?.['aria-describedby'] ?? ''
  const hasDescription = Boolean(props.error || props.hint)
  const ownIds = hasDescription ? [id + '-d'] : []
  const ids: string[] = []

  for (const item of nativeIds.split(/\s+/).concat(ownIds)) {
    if (item && !ids.includes(item)) {
      ids.push(item)
    }
  }

  if (ids.length === 0) {
    return undefined
  }

  return ids.join(' ')
}

// Native attributes of the field element. Later sources win: defaults, then nativeProps, then the top-level props.
function inputAttrs<V, E extends HTMLElement>(
  props: InputHost<V, E>,
  id: string,
  defaults?: InputAttrs
): InputAttrs {
  const describedBy = getInputDescribedBy(props, id)
  const onBlur = getInputHandler(props, 'onBlur')
  const onFocus = getInputHandler(props, 'onFocus')
  const onKeyDown = getInputHandler(props, 'onKeyDown')
  const defined = omitUndefinedAttrs({
    'aria-describedby': describedBy,
    'aria-invalid': props.error ? true : undefined,
    'aria-label': props['aria-label'],
    'aria-readonly': props.locked || undefined,
    autoComplete: props.autoComplete,
    autoFocus: props.autoFocus,
    'data-testid': props['data-testid'],
    disabled: props.disabled || undefined,
    id,
    maxLength: props.maxLength,
    minLength: props.minLength,
    name: props.name,
    placeholder: props.placeholder,
    readOnly: props.locked || undefined,
    required: props.required || undefined,
    onBlur,
    onFocus,
    onKeyDown
  })

  return {
    ...defaults,
    ...props.nativeProps,
    ...defined
  }
}

// Attributes of a fieldset that holds native inputs (radio, choice cards).
// The inputs take the focus, so autoFocus and the text-only attributes stay off it.
function inputGroupAttrs<V, E extends HTMLElement>(
  props: InputHost<V, E>,
  id: string
): InputAttrs {
  return {
    ...inputAttrs(props, id),
    'aria-readonly': undefined,
    autoComplete: undefined,
    autoFocus: undefined,
    name: undefined,
    placeholder: undefined,
    readOnly: undefined,
    required: undefined
  }
}

// Index of the option that takes the tab stop: the selected one, else the first enabled one.
function inputGroupStop<T>(
  options: InputGroupOption<T>[],
  isOn: (value: T) => boolean
): number {
  let first = -1

  for (let index = 0; index < options.length; index++) {
    const option = options[index]

    if (!option.disabled) {
      if (isOn(option.value)) {
        return index
      }

      if (first < 0) {
        first = index
      }
    }
  }

  return first
}

// Label, hint and error around a control, with className and style on the outer wrapper.
function inputWrap(
  props: InputWrapProps,
  id: string,
  body: ReactNode,
  className?: string
): ReactElement {
  return h(Field, {
    className: cx(
      className,
      props.size === 'sm' && 'gds-size-sm',
      props.size === 'lg' && 'gds-size-lg',
      props.locked && 'is-locked',
      props.className
    ),
    error: props.error,
    hint: props.hint,
    id,
    label: props.label,
    style: props.style
  },
    body
  )
}

function inputAddon(node: ReactNode): ReactElement {
  return h('span', { className: 'gds-addon' }, node)
}

// Joins prefix, suffix and extra nodes to a control.
function inputBox(
  props: InputAffixProps,
  control: ReactNode,
  lead?: ReactNode,
  trail?: ReactNode
): ReactNode {
  const left = props.prefix ? inputAddon(props.prefix) : lead
  const right = props.suffix ? inputAddon(props.suffix) : null

  if (!left && !right && !trail) {
    return control
  }

  return h('div', { className: 'gds-affix' },
    left,
    control,
    right,
    trail
  )
}

// Hidden native input so a plain HTML form submits the value of a custom widget (an array makes one input per item).
function inputHidden(
  name: string | undefined,
  value: unknown,
  isDisabled?: boolean
): ReactElement[] | null {
  if (!name) {
    return null
  }

  const values = Array.isArray(value) ? value : [value]

  return values.map((item, index) => {
    const isMissing = item === null || item === undefined

    return h('input', {
      key: index,
      disabled: isDisabled || undefined,
      name,
      type: 'hidden',
      value: isMissing ? '' : String(item)
    })
  })
}

// One stable ref callback that fills both the forwarded ref and an internal one.
function inputRef<E extends HTMLElement>(
  ref: ForwardedRef<E> | undefined,
  own: { current: E | null }
): (element: E | null) => void {
  return React.useCallback((element: E | null) => {
    own.current = element

    if (typeof ref === 'function') {
      ref(element)
    } else if (ref) {
      ref.current = element
    }
  }, [ref])
}

// Shared body of the text variations.
// config: tag, attrs (defaults), cls, wrap, check + message, lead(ctx), trail(ctx), keydown(e, ctx).
function inputText<E extends HTMLInputElement | HTMLTextAreaElement>(
  props: InputHost<string, E>,
  ref: ForwardedRef<E>,
  config: InputTextConfig<E>
): ReactElement {
  const {
    check,
    keydown,
    lead,
    tag: tagProp,
    trail
  } = config
  const tag = tagProp || 'input'
  const id = inputId(props)
  const [value, setValue] = useControlled(props.value, props.defaultValue ?? '')
  const [isBlurred, setIsBlurred] = useState(false)
  const ownRef = useRef<E | null>(null)
  const setRef = inputRef(ref, ownRef)
  const isFormatBad = Boolean(check && value && !props.locked && !check(value))
  const message = isFormatBad ? config.message : ''
  const hasFormatError = Boolean(message) && isBlurred && !props.error

  inputReport(props, message)

  const hostProps = hasFormatError ? { ...props, error: message } : props
  const attrs = inputAttrs(hostProps, id, config.attrs)

  function setText(next: string): void {
    setValue(next)
    props.onValueChange?.(next)
  }

  function focusInput(): void {
    ownRef.current?.focus()
  }

  const context: InputTextCtx = {
    focus: focusInput,
    set: setText,
    value
  }

  function onChange(event: ReactChangeEvent<E>): void {
    if (props.locked) {
      return
    }

    setValue(event.target.value)
    inputCall(props, 'onChange', event)
    props.onValueChange?.(event.target.value)
  }

  function onBlur(event: ReactFocusEvent<E>): void {
    setIsBlurred(true)
    inputCall(props, 'onBlur', event)
  }

  function onKeyDown(event: ReactKeyboardEvent<E>): void {
    inputCall(props, 'onKeyDown', event)

    if (keydown && !props.locked && !props.disabled) {
      keydown(event, context)
    }
  }

  const element = h(tag, {
    ...attrs,
    ref: setRef,
    className: cx('gds-input', config.cls),
    value,
    onBlur,
    onChange,
    onKeyDown
  })

  if (tag === 'textarea') {
    return inputWrap(hostProps, id, element, config.wrap)
  }

  const body = inputBox(hostProps, element, lead?.(context), trail?.(context))

  return inputWrap(hostProps, id, body, config.wrap)
}

function isInputRuleSet(value: unknown): boolean {
  const isMissing = value === null || value === undefined
  const isFalse = value === false

  return !isMissing && !isFalse
}

// Field rules a variation exposes through its own props.
function getInputRules<V>(props: InputRuleProps<V>): FormRules {
  const rules: FormRules = {}

  if (isInputRuleSet(props.required)) {
    rules.required = props.required
  }

  if (isInputRuleSet(props.minLength)) {
    rules.minLength = props.minLength
  }

  if (isInputRuleSet(props.maxLength)) {
    rules.maxLength = props.maxLength
  }

  if (isInputRuleSet(props.min)) {
    rules.min = props.min
  }

  if (isInputRuleSet(props.max)) {
    rules.max = props.max
  }

  if (isInputRuleSet(props.validate)) {
    // The form calls it with the field value, which is a V.
    rules.validate = props.validate as FormRules['validate']
  }

  return rules
}

// A variation tells the Form about its own format check (email, url, mask) so submit can stop on it.
function inputReport<V, E extends HTMLElement>(
  props: InputHost<V, E>,
  message?: string
): void {
  if (props.formEntry) {
    props.formEntry.builtin = message || ''
  }
}

type InputComponentProps<P, E> = P & RefAttributes<E>

export type InputComponent<P, E> = ForwardRefExoticComponent<InputComponentProps<P, E>>

// Wraps the render function of a variation so that, inside a Form, a field with a `name` registers itself by name.
// config.empty: the empty value (or a function of the props); config.pick: a control without typing, whose error
// shows on change.
// Outside a Form, or without a name, the variation renders as it is.
function inputField<V, E extends HTMLElement, P extends InputHost<V, E>>(
  render: (props: P, ref: ForwardedRef<E>) => ReactElement,
  config?: InputFieldConfig<V, P>
): ForwardRefExoticComponent<PropsWithoutRef<P> & RefAttributes<E>> {
  const {
    empty,
    pick
  } = config || {}
  // forwardRef hands the render function the props without ref; P has none.
  const Plain = React.forwardRef<E, P>((props, ref) => render(props as P, ref))
  const Bound = React.forwardRef<E, P>(function InputBound(rawProps, ref) {
    const props = rawProps as P
    const t = useT()
    const rules = getInputRules(props)
    const label = typeof props.label === 'string' ? props.label : undefined

    function getEmpty(): V {
      // V can be a function type itself, so typeof alone does not tell the two apart.
      return (empty as (props: P) => V)(props)
    }

    const field = useFormField<V>({
      defaultValue: props.defaultValue,
      empty: typeof empty === 'function' ? getEmpty : empty,
      id: props.id,
      label,
      name: props.name || '',
      pick,
      rules,
      value: props.value
    })
    const hint = field.checking ? t('form.checking', 'Checking...') : props.hint

    function onValueChange(value: V): void {
      field.setValue(value)
      props.onValueChange?.(value)
    }

    function onBlur(event: ReactFocusEvent<E>): void {
      field.onBlur()
      props.onBlur?.(event)
    }

    const hostProps: P = {
      ...props,
      defaultValue: undefined,
      disabled: field.disabled || props.disabled,
      error: field.error || props.error,
      formEntry: field.entry,
      hint,
      id: field.id,
      name: field.name,
      validate: undefined,
      value: field.value,
      onBlur,
      onValueChange
    }

    return render(hostProps, ref)
  })

  return React.forwardRef<E, P>(function InputField(props, ref) {
    const isBound = Boolean(React.useContext(FormCtx)) && Boolean(props.name)
    const Component = isBound ? Bound : Plain

    return h(Component, {
      ...props,
      ref
    })
  })
}

export {
  inputAddon,
  inputAttrs,
  inputBox,
  inputCall,
  inputChain,
  inputField,
  inputGroupAttrs,
  inputGroupStop,
  inputHidden,
  inputId,
  inputLockKeys,
  inputRef,
  inputReport,
  inputText,
  inputWrap
}
