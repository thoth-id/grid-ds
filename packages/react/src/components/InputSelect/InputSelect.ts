import { cx } from '../../../../core/src/utils'
import { Input } from '../Input/Input'
import { useControlled, useDismiss, useOpen } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import {
  inputAttrs,
  inputBox,
  inputCall,
  inputChain,
  inputField,
  inputHidden,
  inputId,
  inputLockKeys,
  inputRef,
  inputWrap
} from '../../shared/input'
import type { InputAffixProps, InputBaseProps } from '../../shared/input'
import { React, h, useEffect, useRef, useState } from '../../shared/react'
import type {
  ButtonHTMLAttributes,
  ChangeEvent,
  ForwardedRef,
  ForwardRefExoticComponent,
  InputHTMLAttributes,
  KeyboardEvent,
  MouseEvent,
  ReactElement,
  Ref,
  RefAttributes,
  SelectHTMLAttributes
} from 'react'

export interface InputOption {
  disabled?: boolean
  label: string
  value: string
}

export interface InputSelectListOwnProps extends InputAffixProps {
  /** Opens the list at first render, for previews and docs */
  defaultOpen?: boolean
  native?: false
  /** Controlled state. The list asks to change it through `onOpen` and `onClose`. */
  open?: boolean
  options: InputOption[]
  onClose?: () => void
  onOpen?: () => void
}

export interface InputSelectNativeOwnProps extends InputAffixProps {
  native: true
  options: InputOption[]
}

/** The custom list: `ref` points to the trigger button */
export type InputSelectListProps = InputBaseProps<string | null, HTMLButtonElement, InputSelectListOwnProps>

/** The browser's own select, which opens the system picker on phones: `ref` points to the select */
export type InputSelectNativeProps = InputBaseProps<string | null, HTMLSelectElement, InputSelectNativeOwnProps>

export type InputSelectProps = InputSelectListProps | InputSelectNativeProps

interface InputSelectHostOwnProps extends InputAffixProps {
  defaultOpen?: boolean
  native?: boolean
  open?: boolean
  options: InputOption[]
  onClose?: () => void
  onOpen?: () => void
}

// One field for both elements: the helpers see the events of either, and
// `native` picks the body and the ref.
type InputSelectHost = InputBaseProps<string | null, HTMLButtonElement | HTMLSelectElement, InputSelectHostOwnProps>

type InputSelectClearedKey =
  | 'autoComplete'
  | 'placeholder'
  | 'readOnly'
  | 'required'

type InputSelectNativeNative = SelectHTMLAttributes<HTMLSelectElement>

type InputSelectNativePick = Pick<InputHTMLAttributes<HTMLSelectElement>, 'placeholder'>

type InputSelectNativeAttrs = InputSelectNativeNative
  & RefAttributes<HTMLSelectElement>
  & InputSelectNativePick

type InputSelectTriggerNative = ButtonHTMLAttributes<HTMLButtonElement>

type InputSelectTriggerPick = Pick<InputHTMLAttributes<HTMLButtonElement>, InputSelectClearedKey>

type InputSelectTriggerAttrs = InputSelectTriggerNative
  & RefAttributes<HTMLButtonElement>
  & InputSelectTriggerPick

type InputSelectListRefProps = InputSelectListProps & RefAttributes<HTMLButtonElement>

type InputSelectNativeRefProps = InputSelectNativeProps & RefAttributes<HTMLSelectElement>

const INPUT_SELECT_OPEN_KEYS = [' ', 'ArrowDown', 'ArrowUp', 'Enter']

function scrollInputSelectActive(list: HTMLUListElement, index: number): void {
  const element = list.children[index]

  if (!(element instanceof HTMLElement)) {
    return
  }

  const bottom = element.offsetTop + element.offsetHeight
  const isAbove = element.offsetTop < list.scrollTop
  const isBelow = bottom > list.scrollTop + list.clientHeight

  if (isAbove) {
    list.scrollTop = element.offsetTop
  } else if (isBelow) {
    list.scrollTop = bottom - list.clientHeight
  }
}

function InputSelectNativeField(
  props: InputSelectNativeProps,
  ref: ForwardedRef<HTMLSelectElement>
): ReactElement {
  const {
    defaultValue: defaultValueProp,
    locked,
    nativeProps,
    options: optionsProp,
    placeholder,
    value: controlledValue,
    onValueChange
  } = props
  const defaultValue = defaultValueProp ?? null
  const options = optionsProp || []
  const id = inputId(props)
  const [value, setValue] = useControlled(controlledValue, defaultValue)
  const onNativeMouseDown = nativeProps?.onMouseDown

  function onChange(event: ChangeEvent<HTMLSelectElement>): void {
    if (locked) {
      return
    }

    const next = event.target.value === '' ? null : event.target.value

    setValue(next)
    onValueChange?.(next)
  }

  function onMouseDown(event: MouseEvent<HTMLSelectElement>): void {
    onNativeMouseDown?.(event)

    if (!event.defaultPrevented && locked) {
      event.preventDefault()
      event.currentTarget.focus()
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLSelectElement>): void {
    inputCall(props, 'onKeyDown', event)

    if (locked) {
      inputLockKeys(event, true)
    }
  }

  function renderOption(option: InputOption): ReactElement {
    return h('option', {
      key: option.value,
      disabled: option.disabled,
      value: option.value
    },
      option.label
    )
  }

  const attrs: InputSelectNativeAttrs = {
    ...inputAttrs(props, id),
    ref,
    className: 'gds-input gds-native-select',
    placeholder: undefined,
    value: value ?? '',
    onChange: inputChain(props, 'onChange', onChange),
    onKeyDown,
    onMouseDown
  }
  const hasEmptyOption = placeholder || value === null || value === undefined
  const select = h('select', attrs,
    hasEmptyOption && h('option', {
      disabled: Boolean(placeholder),
      value: ''
    },
      placeholder
    ),
    options.map(renderOption)
  )
  const box = h('div', { className: 'gds-native' },
    select,
    h(Icon, {
      className: 'gds-native-icon',
      name: 'caret'
    })
  )

  return inputWrap(props, id, inputBox(props, box))
}

const InputSelectNative = React.forwardRef<HTMLSelectElement, InputSelectNativeProps>(InputSelectNativeField)

function InputSelectListField(
  props: InputSelectListProps,
  ref: ForwardedRef<HTMLButtonElement>
): ReactElement {
  const {
    defaultOpen,
    defaultValue: defaultValueProp,
    disabled,
    locked,
    name,
    open,
    options: optionsProp,
    placeholder,
    required,
    value: controlledValue,
    onClose,
    onOpen,
    onValueChange
  } = props
  const defaultValue = defaultValueProp ?? null
  const options = optionsProp || []
  const t = useT()
  const id = inputId(props)
  const [value, setValue] = useControlled(controlledValue, defaultValue)
  const [isOpen, setIsOpen, resetOpen] = useOpen({
    defaultOpen,
    open,
    onClose,
    onOpen
  })
  const [active, setActive] = useState(0)
  const wrapRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const isUserOpenRef = useRef(false)
  const setRef = inputRef(ref, buttonRef)
  const isFrozen = locked || disabled
  const isShown = isOpen && !isFrozen
  const selected = options.find((option) => option.value === value)

  useDismiss(wrapRef, isShown, () => setIsOpen(false))

  useEffect(() => {
    if (isFrozen && isOpen) {
      resetOpen(false)
    }
  }, [isFrozen])

  useEffect(() => {
    if (isShown && isUserOpenRef.current && listRef.current) {
      listRef.current.focus({ preventScroll: true })
    }
  }, [isShown])

  useEffect(() => {
    const list = listRef.current

    if (!isShown || !list) {
      return
    }

    scrollInputSelectActive(list, active)
  }, [active, isShown])

  function openList(): void {
    const index = options.findIndex((option) => option.value === value)

    const nextActive = Math.max(index, 0)

    setActive(nextActive)
    isUserOpenRef.current = true
    setIsOpen(true)
  }

  function closeList(): void {
    setIsOpen(false)
    buttonRef.current?.focus()
  }

  function choose(option: InputOption | undefined): void {
    if (!option || option.disabled) {
      return
    }

    if (option.value !== value) {
      setValue(option.value)
      onValueChange?.(option.value)
    }

    closeList()
  }

  function move(direction: number): void {
    let index = active

    for (let step = 0; step < options.length; step++) {
      index = (index + direction + options.length) % options.length

      if (!options[index].disabled) {
        break
      }
    }

    setActive(index)
  }

  function isInRange(index: number): boolean {
    return index >= 0 && index < options.length
  }

  function getEdge(direction: number): number {
    let index = direction > 0 ? 0 : options.length - 1

    while (isInRange(index) && options[index].disabled) {
      index += direction
    }

    if (isInRange(index)) {
      return index
    }

    return active
  }

  function onTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>): void {
    inputCall(props, 'onKeyDown', event)

    if (!isFrozen && INPUT_SELECT_OPEN_KEYS.includes(event.key)) {
      event.preventDefault()
      openList()
    }
  }

  function onListKeyDown(event: KeyboardEvent<HTMLUListElement>): void {
    const isChoose = event.key === 'Enter' || event.key === ' '

    if (isChoose) {
      event.preventDefault()
      choose(options[active])

      return
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        move(1)
        break

      case 'ArrowUp':
        event.preventDefault()
        move(-1)
        break

      case 'Home':
        event.preventDefault()
        setActive(getEdge(1))
        break

      case 'End':
        event.preventDefault()
        setActive(getEdge(-1))
        break

      case 'Escape':
        event.preventDefault()
        event.stopPropagation()
        closeList()
        break

      case 'Tab':
        setIsOpen(false)
        break
    }
  }

  function onTriggerClick(): void {
    if (isFrozen) {
      return
    }

    if (isOpen) {
      setIsOpen(false)
    } else {
      openList()
    }
  }

  function getLabel(): string {
    if (selected) {
      return selected.label
    }

    return placeholder || t('select.placeholder')
  }

  function renderOption(option: InputOption, index: number): ReactElement {
    const isSelected = option.value === value

    function onPointerMove(): void {
      if (!option.disabled) {
        setActive(index)
      }
    }

    function onClick(): void {
      choose(option)
    }

    return h('li', {
      key: option.value,
      'aria-disabled': option.disabled || undefined,
      'aria-selected': isSelected,
      className: cx('gds-option', index === active && 'is-active'),
      id: `${id}-o${index}`,
      role: 'option',
      onClick,
      onPointerMove
    },
      h('span', null, option.label),
      isSelected && h(Icon, { name: 'check' })
    )
  }

  const attrs: InputSelectTriggerAttrs = {
    ...inputAttrs(props, id, { type: 'button' }),
    ref: setRef,
    'aria-controls': isShown ? `${id}-l` : undefined,
    'aria-expanded': isShown,
    'aria-haspopup': 'listbox',
    'aria-required': required || undefined,
    autoComplete: undefined,
    className: 'gds-input gds-trigger',
    name: undefined,
    placeholder: undefined,
    readOnly: undefined,
    required: undefined,
    role: 'combobox',
    onClick: inputChain(props, 'onClick', onTriggerClick),
    onKeyDown: onTriggerKeyDown
  }
  const trigger = h('button', attrs,
    h('span', { className: selected ? 'gds-value' : 'gds-placeholder' }, getLabel()),
    h(Icon, { name: 'caret' })
  )

  const wrap = h('div', {
    ref: wrapRef,
    className: 'gds-pop-wrap'
  },
    inputBox(props, trigger),
    isShown && h('ul', {
      ref: listRef,
      'aria-activedescendant': `${id}-o${active}`,
      'aria-labelledby': id,
      className: 'gds-pop gds-list',
      id: `${id}-l`,
      role: 'listbox',
      tabIndex: -1,
      onKeyDown: onListKeyDown
    },
      options.map(renderOption)
    ),
    inputHidden(name, value, disabled)
  )

  return inputWrap(props, id, wrap)
}

const InputSelectList = React.forwardRef<HTMLButtonElement, InputSelectListProps>(InputSelectListField)

function InputSelectField(
  props: InputSelectHost,
  ref: ForwardedRef<HTMLButtonElement | HTMLSelectElement>
): ReactElement {
  if (props.native) {
    return h(InputSelectNative, {
      ...props,
      native: true,
      ref: ref as Ref<HTMLSelectElement>
    })
  }

  return h(InputSelectList, {
    ...props,
    native: false,
    ref: ref as Ref<HTMLButtonElement>
  })
}

const InputSelect = inputField<string | null, HTMLButtonElement | HTMLSelectElement, InputSelectHost>(
  InputSelectField,
  {
    empty: null,
    pick: true
  }
) as ForwardRefExoticComponent<InputSelectListRefProps | InputSelectNativeRefProps>

Input.Select = InputSelect

export { InputSelect }
