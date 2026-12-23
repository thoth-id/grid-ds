import { cx } from '../../../../web/src/utils'
import { Input } from '../Input/Input'
import { useAnchor } from '../../shared/anchor'
import { useControlled } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon, renderIcon } from '../../shared/icon'
import type { IconSource } from '../../shared/icon'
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
import {
  orderInputOptions,
  renderInputOptionBody,
  renderInputOptionMask,
  renderInputOptions,
  scrollInputOptionActive
} from '../../shared/options'
import type { InputOptionState } from '../../shared/options'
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
  ReactNode,
  Ref,
  RefAttributes,
  SelectHTMLAttributes
} from 'react'

export interface InputOption {
  disabled?: boolean
  label: string
  value: string
}

/** Option of the list pickers: `Input.Select`, `Input.Combobox` and `Input.MultiSelect` */
export interface InputListOption extends InputOption {
  /** Secondary line, also searched */
  description?: string
  /** Options with the same `group` are listed together under it */
  group?: string
  /** A Material Symbols name or your own node, such as a bank logo */
  icon?: IconSource
  /** Extra words the search matches, never shown */
  keywords?: string[]
}

export interface InputSelectListOwnProps extends InputAffixProps {
  /** Opens the list at first render, for previews and docs */
  defaultOpen?: boolean
  native?: false
  /** Controlled state. The list asks to change it through `onOpen` and `onClose`. */
  open?: boolean
  options: InputListOption[]
  onClose?: () => void
  onOpen?: () => void
  /**
   * Draws the content of an option. It is hidden from assistive tech, which gets `label`
   * and `description`.
   */
  renderOption?: (option: InputListOption, state: InputOptionState) => ReactNode
  /** Draws the chosen value in the closed field. Screen readers still get `label`. */
  renderValue?: (option: InputListOption) => ReactNode
}

export interface InputSelectNativeOwnProps extends InputAffixProps {
  native: true
  /** The system picker shows `label` and `group` only */
  options: InputListOption[]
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
  options: InputListOption[]
  onClose?: () => void
  onOpen?: () => void
  renderOption?: (option: InputListOption, state: InputOptionState) => ReactNode
  renderValue?: (option: InputListOption) => ReactNode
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

  function renderNativeOption(option: InputListOption): ReactElement {
    return h('option', {
      key: option.value,
      disabled: option.disabled,
      value: option.value
    },
      option.label
    )
  }

  function renderNativeOptions(): ReactNode {
    const ordered = orderInputOptions(options)
    const groups = Array.from(new Set(ordered.map((option) => option.group)))

    return groups.map((group) => {
      const items = ordered.filter((option) => option.group === group).map(renderNativeOption)

      if (!group) {
        return items
      }

      return h('optgroup', {
        key: 'group:' + group,
        label: group
      },
        items
      )
    })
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
    renderNativeOptions()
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
    onValueChange,
    renderOption,
    renderValue
  } = props
  const defaultValue = defaultValueProp ?? null
  const options = orderInputOptions(optionsProp || [])
  const t = useT()
  const id = inputId(props)
  const [value, setValue] = useControlled(controlledValue, defaultValue)
  const isFrozen = locked || disabled
  const anchor = useAnchor({
    defaultOpen,
    frozen: isFrozen,
    open,
    onClose,
    onOpen
  })
  const isOpen = anchor.open
  const [active, setActive] = useState(0)
  const listRef = useRef<HTMLUListElement>(null)
  const setRef = inputRef(ref, anchor.trigger)
  const selected = options.find((option) => option.value === value)

  useEffect(() => {
    if (isOpen && anchor.user.current && listRef.current) {
      listRef.current.focus({ preventScroll: true })
    }
  }, [isOpen])

  useEffect(() => {
    const list = listRef.current

    if (!isOpen || !list) {
      return
    }

    scrollInputOptionActive(list, `${id}-o${active}`)
  }, [active, isOpen])

  function openList(): void {
    const index = options.findIndex((option) => option.value === value)

    const nextActive = Math.max(index, 0)

    setActive(nextActive)
    anchor.show()
  }

  function closeList(): void {
    anchor.close()
  }

  function choose(option: InputListOption | undefined): void {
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
        anchor.hide()
        break
    }
  }

  function onTriggerClick(): void {
    if (isFrozen) {
      return
    }

    if (isOpen) {
      anchor.hide()
    } else {
      openList()
    }
  }

  function renderTriggerValue(): ReactElement {
    if (!selected) {
      return h('span', { className: 'gds-placeholder' }, placeholder || t('select.placeholder'))
    }

    if (renderValue) {
      return h('span', { className: 'gds-value gds-value--rich' },
        renderInputOptionMask(renderValue(selected), selected.label)
      )
    }

    if (selected.icon) {
      return h('span', { className: 'gds-value gds-value--rich' },
        renderIcon(selected.icon),
        h('span', { className: 'gds-value' }, selected.label)
      )
    }

    return h('span', { className: 'gds-value' }, selected.label)
  }

  function renderListOption(option: InputListOption, index: number): ReactElement {
    const isSelected = option.value === value

    function onPointerMove(): void {
      if (!option.disabled) {
        setActive(index)
      }
    }

    function onClick(): void {
      choose(option)
    }

    const optionId = `${id}-o${index}`
    const custom = renderOption?.(option, {
      query: '',
      selected: isSelected
    })
    const body = renderInputOptionBody(option, optionId, custom)

    return h('li', {
      ...body.attrs,
      key: option.value,
      'aria-disabled': option.disabled || undefined,
      'aria-selected': isSelected,
      className: cx('gds-option', index === active && 'is-active'),
      id: optionId,
      role: 'option',
      onClick,
      onPointerMove
    },
      body.content,
      isSelected && h(Icon, { name: 'check' })
    )
  }

  const attrs: InputSelectTriggerAttrs = {
    ...inputAttrs(props, id, { type: 'button' }),
    ref: setRef,
    'aria-controls': isOpen ? `${id}-l` : undefined,
    'aria-expanded': isOpen,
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
    renderTriggerValue(),
    h(Icon, { name: 'caret' })
  )

  const wrap = h('div', {
    ...anchor.props,
    ref: anchor.wrap,
    className: 'gds-pop-wrap'
  },
    inputBox(props, trigger),
    isOpen && h('ul', {
      ref: listRef,
      'aria-activedescendant': `${id}-o${active}`,
      'aria-labelledby': id,
      className: 'gds-pop gds-list',
      id: `${id}-l`,
      role: 'listbox',
      tabIndex: -1,
      onKeyDown: onListKeyDown
    },
      renderInputOptions(options, id, renderListOption)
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
