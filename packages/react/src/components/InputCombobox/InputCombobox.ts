import { cx, norm } from '../../../../web/src/utils'
import { Input } from '../Input/Input'
import { useAnchor } from '../../shared/anchor'
import { useControlled, useIsoLayoutEffect } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon, renderIcon } from '../../shared/icon'
import { createPart, findPart } from '../../shared/parts'
import {
  inputAttrs,
  inputBox,
  inputCall,
  inputChain,
  inputField,
  inputHidden,
  inputId,
  inputWrap
} from '../../shared/input'
import type { InputAffixProps, InputBaseProps, InputTextNative, InputComponent } from '../../shared/input'
import {
  isInputOptionMatch,
  orderInputOptions,
  renderInputOptionBody,
  renderInputOptions,
  scrollInputOptionActive
} from '../../shared/options'
import type { InputOptionState } from '../../shared/options'
import type { InputListOption } from '../InputSelect/InputSelect'
import { h, useEffect, useRef, useState } from '../../shared/react'
import type {
  ChangeEvent,
  FocusEvent,
  ForwardedRef,
  InputHTMLAttributes,
  KeyboardEvent,
  PointerEvent,
  ReactElement,
  ReactNode,
  RefAttributes
} from 'react'

export interface InputComboboxOwnProps extends InputAffixProps {
  /** `Input.Combobox.Empty` replaces the text shown when the search finds nothing. */
  children?: ReactNode
  /** Opens the list at first render, for previews and docs */
  defaultOpen?: boolean
  /** Search text at first render */
  defaultQuery?: string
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
  /**
   * Draws the chosen value over the closed field, such as a masked name. The input stays empty
   * until the user types, and `label` describes it for screen readers only.
   */
  renderValue?: (option: InputListOption) => ReactNode
}

export type InputComboboxProps = InputBaseProps<string | null, HTMLInputElement, InputComboboxOwnProps, InputTextNative>

export interface InputComboboxEmptyProps {
  children?: ReactNode
}

export interface InputComboboxComponent extends InputComponent<InputComboboxProps, HTMLInputElement> {
  Empty: (props: InputComboboxEmptyProps) => ReactElement
}

const InputComboboxEmpty = createPart('InputComboboxEmpty')

function getInputComboboxShown(
  options: InputListOption[],
  search: string,
  isSelectedQuery: boolean
): InputListOption[] {
  if (!search || isSelectedQuery) {
    return options
  }

  return options.filter((option) => isInputOptionMatch(option, search))
}

function InputComboboxField(
  props: InputComboboxProps,
  ref: ForwardedRef<HTMLInputElement>
): ReactElement {
  const {
    children,
    defaultOpen,
    defaultQuery,
    defaultValue: defaultValueProp,
    disabled,
    locked,
    name,
    open,
    options: optionsProp,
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
  const empty = findPart(children, InputComboboxEmpty)
  const id = inputId(props)
  const [value, setValue] = useControlled(controlledValue, defaultValue)
  const selected = options.find((option) => option.value === value)
  const selectedLabel = selected ? selected.label : null
  const [query, setQuery] = useState(defaultQuery ?? selectedLabel ?? '')
  const [isEditing, setIsEditing] = useState(defaultQuery !== undefined)
  const isFrozen = locked || disabled
  const anchor = useAnchor({
    closeOnBlur: true,
    defaultOpen,
    frozen: isFrozen,
    getTrigger: getInput,
    open,
    onClose,
    onOpen
  })
  const isOpen = anchor.open
  const [active, setActive] = useState(0)
  const listRef = useRef<HTMLUListElement>(null)
  const previousRef = useRef(value)
  // With `renderValue` only what the user types goes into the input: a label painted transparent
  // still shows through undo, forced colors or a failed selection.
  const isValueHidden = Boolean(renderValue) && !isEditing
  const text = isValueHidden ? '' : query
  const trimmed = text.trim()
  const search = norm(trimmed)
  const isSelectedQuery = Boolean(selected && text === selected.label)
  const shown = getInputComboboxShown(options, search, isSelectedQuery)
  const hasActive = isOpen && Boolean(shown[active])
  const isMasked = Boolean(isValueHidden && selected)
  const hasValue = value !== null && value !== undefined
  const isLeadShown = Boolean(!renderValue && selected?.icon && query === selectedLabel)

  function getInput(): HTMLElement | null {
    return anchor.wrap.current?.querySelector('input') ?? null
  }

  // Before paint: a masked field must not show the previous label for a frame.
  useIsoLayoutEffect(() => {
    if (previousRef.current === value) {
      return
    }

    previousRef.current = value
    setQuery(selectedLabel ?? '')
    setIsEditing(false)
  }, [value])

  useEffect(() => {
    const isQueryEmpty = !query
    const isValueSynced = value === previousRef.current

    if (selected && isQueryEmpty && isValueSynced) {
      setQuery(selected.label)
    }
  }, [selectedLabel])

  useEffect(() => {
    const list = listRef.current

    if (!isOpen || !list) {
      return
    }

    scrollInputOptionActive(list, `${id}-o${active}`)
  }, [active, isOpen])

  function change(next: string | null): void {
    setValue(next)
    onValueChange?.(next)
  }

  function choose(option: InputListOption | undefined): void {
    if (!option || option.disabled) {
      return
    }

    previousRef.current = option.value

    if (option.value !== value) {
      change(option.value)
    }

    setQuery(option.label)
    setIsEditing(false)
    anchor.hide()
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    inputCall(props, 'onKeyDown', event)

    if (isFrozen) {
      return
    }

    // The empty input of a hidden value has no text to delete, so no change event comes.
    if (isValueHidden && hasValue && (event.key === 'Backspace' || event.key === 'Delete')) {
      event.preventDefault()
      previousRef.current = null
      setQuery('')
      change(null)

      return
    }

    const item = shown[active]
    const nextActive = Math.min(active + 1, shown.length - 1)
    const previousActive = Math.max(active - 1, 0)

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()

        if (isOpen) {
          setActive(nextActive)
        } else {
          anchor.setOpen(true)
          setActive(0)
        }

        break

      case 'ArrowUp':
        event.preventDefault()
        setActive(previousActive)
        break

      case 'Enter':
        if (isOpen && item) {
          event.preventDefault()
          choose(item)
        }

        break

      case 'Escape':
        if (isOpen) {
          event.preventDefault()
          event.stopPropagation()
          anchor.hide()
        } else {
          setQuery('')
        }

        break
    }
  }

  function onInputChange(event: ChangeEvent<HTMLInputElement>): void {
    if (locked) {
      return
    }

    const typed = event.target.value

    setQuery(typed)
    setIsEditing(true)
    anchor.setOpen(true)
    setActive(0)

    const isTypedEmpty = !typed

    if (isTypedEmpty && hasValue) {
      previousRef.current = null
      change(null)
    }
  }

  function onClick(): void {
    if (!isFrozen) {
      anchor.setOpen(true)
    }
  }

  function onBlur(event: FocusEvent<HTMLInputElement>): void {
    setQuery(selectedLabel ?? '')
    setIsEditing(false)

    inputCall(props, 'onBlur', event)
  }

  function renderListOption(option: InputListOption, index: number): ReactElement {
    const isSelected = option.value === value

    function onPointerMove(): void {
      if (!option.disabled) {
        setActive(index)
      }
    }

    function onPointerDown(event: PointerEvent<HTMLLIElement>): void {
      event.preventDefault()
    }

    function onOptionClick(): void {
      choose(option)
    }

    const optionId = `${id}-o${index}`
    const custom = renderOption?.(option, {
      query: isSelectedQuery ? '' : trimmed,
      selected: isSelected
    })
    const body = renderInputOptionBody(option, optionId, custom, isSelectedQuery ? '' : search)

    return h('li', {
      ...body.attrs,
      key: option.value,
      'aria-disabled': option.disabled || undefined,
      'aria-selected': isSelected,
      className: cx('gds-option', index === active && 'is-active'),
      id: optionId,
      role: 'option',
      onClick: onOptionClick,
      onPointerDown,
      onPointerMove
    },
      body.content,
      isSelected && h(Icon, { name: 'check' })
    )
  }

  function renderItems(): ReactNode {
    if (shown.length) {
      return renderInputOptions(shown, id, renderListOption)
    }

    return h('li', {
      className: 'gds-option gds-empty',
      role: 'presentation'
    },
      empty ? empty.props.children : t('combobox.empty')
    )
  }

  const baseAttrs = inputAttrs(props, id, {
    autoComplete: 'off',
    type: 'text'
  })
  const describedBy = baseAttrs['aria-describedby'] as string | undefined
  const isRequired = Boolean(baseAttrs.required)
  const valueId = `${id}-v`
  const attrs: InputHTMLAttributes<HTMLInputElement> & RefAttributes<HTMLInputElement> = {
    ...baseAttrs,
    ref,
    'aria-activedescendant': hasActive ? `${id}-o${active}` : undefined,
    'aria-autocomplete': 'list',
    'aria-controls': `${id}-l`,
    'aria-expanded': isOpen,
    'aria-describedby': isMasked ? cx(describedBy, valueId) : describedBy,
    'aria-required': isRequired || undefined,
    className: 'gds-input gds-combo-input',
    name: undefined,
    placeholder: isMasked ? undefined : props.placeholder,
    // The value is in the hidden input: an empty box must not fail the form.
    required: isValueHidden && hasValue ? false : isRequired,
    role: 'combobox',
    value: text,
    onBlur,
    onChange: inputChain(props, 'onChange', onInputChange),
    onClick: inputChain(props, 'onClick', onClick),
    onKeyDown
  }
  const input = h('input', attrs)
  const lead = isLeadShown
    ? h('span', { className: 'gds-combo-icon' }, renderIcon(selected?.icon))
    : h(Icon, {
      className: 'gds-combo-icon',
      name: 'search'
    })
  const combo = h('div', { className: 'gds-combo' },
    lead,
    input,
    isMasked && selected && h('div', {
      'aria-hidden': true,
      className: 'gds-combo-value'
    },
      renderValue?.(selected)
    ),
    isMasked && h('span', { className: 'gds-sr', id: valueId }, selectedLabel)
  )

  const wrap = h('div', {
    ...anchor.props,
    ref: anchor.wrap,
    className: 'gds-pop-wrap'
  },
    inputBox(props, combo),
    isOpen && h('ul', {
      ref: listRef,
      className: 'gds-pop gds-list',
      id: `${id}-l`,
      role: shown.length ? 'listbox' : 'presentation'
    },
      renderItems()
    ),
    inputHidden(name, value, disabled)
  )

  return inputWrap(props, id, wrap)
}

const InputComboboxBase: InputComponent<InputComboboxProps, HTMLInputElement> =
  inputField<string | null, HTMLInputElement, InputComboboxProps>(InputComboboxField, {
    empty: null,
    pick: true
  })

const InputCombobox: InputComboboxComponent = Object.assign(InputComboboxBase, { Empty: InputComboboxEmpty })

Input.Combobox = InputCombobox

export { InputCombobox, InputComboboxEmpty }
