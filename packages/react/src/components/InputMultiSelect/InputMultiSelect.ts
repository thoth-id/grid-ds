import { cx, norm } from '../../../../web/src/utils'
import { Input } from '../Input/Input'
import { useAnchor } from '../../shared/anchor'
import { useControlled } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon, renderIcon } from '../../shared/icon'
import { createPart, findPart } from '../../shared/parts'
import {
  inputAttrs,
  inputCall,
  inputChain,
  inputField,
  inputHidden,
  inputId,
  inputRef,
  inputWrap
} from '../../shared/input'
import type { InputBaseProps, InputTextNative, InputComponent } from '../../shared/input'
import {
  isInputOptionMatch,
  orderInputOptions,
  renderInputOptionBody,
  renderInputOptionMask,
  renderInputOptions,
  scrollInputOptionActive
} from '../../shared/options'
import type { InputOptionState } from '../../shared/options'
import type { InputListOption } from '../InputSelect/InputSelect'
import { h, useEffect, useRef, useState } from '../../shared/react'
import type {
  ChangeEvent,
  ForwardedRef,
  InputHTMLAttributes,
  KeyboardEvent,
  MouseEvent,
  PointerEvent,
  ReactElement,
  ReactNode,
  RefAttributes
} from 'react'

export interface InputMultiSelectOwnProps {
  /** `Input.MultiSelect.Empty` replaces the text shown when the search finds nothing. */
  children?: ReactNode
  /** Let people add values that are not in `options` */
  creatable?: boolean
  /** Opens the list at first render, for previews and docs */
  defaultOpen?: boolean
  /** Most values that can be selected */
  max?: number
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
  /** Draws the text of a chosen tag. Screen readers still get `label`. */
  renderValue?: (option: InputListOption) => ReactNode
}

export type InputMultiSelectProps = InputBaseProps<
  string[],
  HTMLInputElement,
  InputMultiSelectOwnProps,
  InputTextNative
>

export interface InputMultiSelectEmptyProps {
  children?: ReactNode
}

export interface InputMultiSelectComponent extends InputComponent<InputMultiSelectProps, HTMLInputElement> {
  Empty: (props: InputMultiSelectEmptyProps) => ReactElement
}

const InputMultiSelectEmpty = createPart('InputMultiSelectEmpty')

// An option, or the "create" row for the text typed.
interface InputMultiSelectItem extends InputListOption {
  create?: boolean
}

function InputMultiSelectField(
  props: InputMultiSelectProps,
  ref: ForwardedRef<HTMLInputElement>
): ReactElement {
  const {
    children,
    creatable,
    defaultOpen,
    defaultValue,
    disabled,
    error,
    label,
    locked,
    max,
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
  const options = orderInputOptions(optionsProp || [])
  const t = useT()
  const empty = findPart(children, InputMultiSelectEmpty)
  const id = inputId(props)
  const ariaLabel = props['aria-label']
  const [value, setValue] = useControlled(controlledValue, defaultValue || [])
  const [query, setQuery] = useState('')
  const isFrozen = locked || disabled
  const anchor = useAnchor({
    closeOnBlur: true,
    defaultOpen,
    frozen: isFrozen,
    getTrigger: () => inputElementRef.current,
    open,
    onClose,
    onOpen
  })
  const isOpen = anchor.open
  const [active, setActive] = useState(0)
  const [message, setMessage] = useState('')
  const listRef = useRef<HTMLUListElement>(null)
  const inputElementRef = useRef<HTMLInputElement | null>(null)
  const setRef = inputRef(ref, inputElementRef)

  function getLabel(optionValue: string): string {
    const option = options.find((item) => item.value === optionValue)

    return option?.label ?? optionValue
  }

  const raw = query.trim()
  const search = norm(raw)
  const isFull = value.length >= (max ?? Infinity)
  let items: InputMultiSelectItem[] = options.filter((option) => {
    const isPicked = value.indexOf(option.value) >= 0
    const isMatch = !search || isInputOptionMatch(option, search)

    return !isPicked && isMatch
  })

  if (creatable && raw) {
    const isOption = options.some((option) => {
      const isLabelMatch = norm(option.label) === search
      const isValueMatch = norm(option.value) === search

      return isLabelMatch || isValueMatch
    })
    const isValue = value.some((item) => norm(getLabel(item)) === search)

    if (!isOption && !isValue) {
      items = items.concat([{
        create: true,
        label: raw,
        value: raw
      }])
    }
  }

  const current = Math.min(active, items.length - 1)
  const isShown = isOpen && !isFull && !isFrozen

  useEffect(() => {
    const list = listRef.current

    if (!isShown || !list) {
      return
    }

    scrollInputOptionActive(list, `${id}-o${current}`)
  }, [current, isShown])

  function change(next: string[]): void {
    setValue(next)
    onValueChange?.(next)
  }

  function add(item: InputMultiSelectItem | undefined): void {
    if (!item || item.disabled || isFull || isFrozen) {
      return
    }

    change(value.concat([item.value]))
    setMessage(t('multiSelect.added', { name: item.label }))
    setQuery('')
    setActive(0)
  }

  function remove(item: string): void {
    if (isFrozen) {
      return
    }

    change(value.filter((entry) => entry !== item))
    setMessage(t('multiSelect.removed', { name: getLabel(item) }))
    inputElementRef.current?.focus()
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    inputCall(props, 'onKeyDown', event)

    if (isFrozen) {
      return
    }

    const item = items[current]
    const nextActive = Math.min(current + 1, items.length - 1)
    const previousActive = Math.max(current - 1, 0)

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()

        if (isShown) {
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
        if (isShown && item) {
          event.preventDefault()
          add(item)
        } else if (raw) {
          event.preventDefault()
        }

        break

      case ',':
        if (creatable && raw) {
          event.preventDefault()
          add(items.find((entry) => entry.create))
        }

        break

      case 'Backspace':
        if (!query && value.length) {
          remove(value[value.length - 1])
        }

        break

      case 'Escape':
        if (isOpen) {
          event.preventDefault()
          event.stopPropagation()
          anchor.hide()
        } else if (query) {
          setQuery('')
        }

        break
    }
  }

  function onInputChange(event: ChangeEvent<HTMLInputElement>): void {
    if (isFrozen) {
      return
    }

    setQuery(event.target.value)
    anchor.setOpen(true)
    setActive(0)
  }

  function onBoxClick(event: MouseEvent<HTMLDivElement>): void {
    if (isFrozen) {
      return
    }

    const isButton = event.target instanceof Element && Boolean(event.target.closest('button'))

    if (!isButton && inputElementRef.current) {
      inputElementRef.current.focus()
      anchor.setOpen(true)
    }
  }

  function renderTagContent(item: string): ReactNode {
    const option = options.find((entry) => entry.value === item)
    const text = getLabel(item)

    if (option && renderValue) {
      return h('span', { className: 'gds-tag-label' },
        renderInputOptionMask(renderValue(option), text)
      )
    }

    return [
      option?.icon && h('span', { key: 'i', className: 'gds-option-lead' }, renderIcon(option.icon, 14)),
      h('span', {
        key: 't',
        className: 'gds-tag-label',
        title: text
      },
        text
      )
    ]
  }

  function renderTag(item: string): ReactElement {
    const text = getLabel(item)

    function onRemove(): void {
      remove(item)
    }

    return h('span', {
      key: item,
      className: 'gds-tag'
    },
      renderTagContent(item),
      !locked && h('button', {
        'aria-label': t('multiSelect.remove', { name: text }),
        className: 'gds-tag-x',
        disabled,
        type: 'button',
        onClick: onRemove
      },
        h(Icon, {
          name: 'close',
          size: 12
        })
      )
    )
  }

  function renderListOption(option: InputMultiSelectItem, index: number): ReactElement {
    const prefix = option.create ? 'new:' : ''

    function onPointerMove(): void {
      if (!option.disabled) {
        setActive(index)
      }
    }

    function onPointerDown(event: PointerEvent<HTMLLIElement>): void {
      event.preventDefault()
    }

    function onClick(): void {
      add(option)
    }

    const optionId = `${id}-o${index}`
    const custom = option.create ? undefined : renderOption?.(option, {
      query: raw,
      selected: false
    })
    const body = option.create
      ? {
        attrs: {},
        content: h('span', null, t('multiSelect.create', { name: option.label }))
      }
      : renderInputOptionBody(option, optionId, custom, search)

    return h('li', {
      ...body.attrs,
      key: prefix + option.value,
      'aria-disabled': option.disabled || undefined,
      'aria-selected': false,
      className: cx('gds-option', index === current && 'is-active'),
      id: optionId,
      role: 'option',
      onClick,
      onPointerDown,
      onPointerMove
    },
      body.content,
      option.create && h(Icon, { name: 'plus' })
    )
  }

  function renderItems(): ReactNode {
    if (items.length) {
      return renderInputOptions(items, id, renderListOption)
    }

    return h('li', {
      className: 'gds-option gds-empty',
      role: 'presentation'
    },
      empty ? empty.props.children : t('multiSelect.empty')
    )
  }

  const hasActiveItem = isShown && Boolean(items[current])
  const isLabelledByLabel = Boolean(!ariaLabel && label)
  const attrs: InputHTMLAttributes<HTMLInputElement> & RefAttributes<HTMLInputElement> = {
    ...inputAttrs(props, id, {
      autoComplete: 'off',
      type: 'text'
    }),
    ref: setRef,
    'aria-activedescendant': hasActiveItem ? `${id}-o${current}` : undefined,
    'aria-autocomplete': 'list',
    'aria-controls': `${id}-l`,
    'aria-expanded': isShown,
    'aria-required': required || undefined,
    className: 'gds-ms-input',
    name: undefined,
    placeholder: value.length ? undefined : placeholder,
    required: undefined,
    role: 'combobox',
    value: query,
    onChange: inputChain(props, 'onChange', onInputChange),
    onKeyDown
  }

  const wrap = h('div', {
    ...anchor.props,
    ref: anchor.wrap,
    className: 'gds-pop-wrap'
  },
    h('div', {
      className: cx('gds-ms', error && 'is-invalid', disabled && 'is-disabled'),
      onClick: onBoxClick
    },
      value.map(renderTag),
      h('input', attrs)
    ),
    isShown && h('ul', {
      ref: listRef,
      'aria-label': ariaLabel,
      'aria-labelledby': isLabelledByLabel ? `${id}-label` : undefined,
      'aria-multiselectable': true,
      className: 'gds-pop gds-list',
      id: `${id}-l`,
      role: 'listbox'
    },
      renderItems()
    ),
    h('div', {
      'aria-live': 'polite',
      className: 'gds-sr'
    },
      message
    ),
    inputHidden(name, value, disabled)
  )

  return inputWrap(props, id, wrap)
}

const InputMultiSelectBase: InputComponent<InputMultiSelectProps, HTMLInputElement> =
  inputField<string[], HTMLInputElement, InputMultiSelectProps>(InputMultiSelectField, {
    empty: [],
    pick: true
  })

const InputMultiSelect: InputMultiSelectComponent = Object.assign(InputMultiSelectBase, {
  Empty: InputMultiSelectEmpty
})

Input.MultiSelect = InputMultiSelect

export { InputMultiSelect, InputMultiSelectEmpty }
