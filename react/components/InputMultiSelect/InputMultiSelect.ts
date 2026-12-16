import { cx, norm } from '../../../core/lib/utils'
import { Input } from '../Input/Input'
import { useControlled, useDismiss } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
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
import type { InputBaseProps, InputTextNative } from '../../shared/input'
import type { InputOption } from '../InputSelect/InputSelect'
import { h, useEffect, useRef, useState } from '../../shared/react'
import type {
  ChangeEvent,
  FocusEvent,
  ForwardedRef,
  ForwardRefExoticComponent,
  InputHTMLAttributes,
  KeyboardEvent,
  MouseEvent,
  PointerEvent,
  ReactElement,
  ReactNode,
  RefAttributes
} from 'react'

export interface InputMultiSelectOwnProps {
  /** Let people add values that are not in `options` */
  creatable?: boolean
  /** Opens the list at first render, for previews and docs */
  defaultOpen?: boolean
  /** Shown when the search finds nothing. Default "No results" */
  emptyText?: string
  /** Most values that can be selected */
  max?: number
  options: InputOption[]
}

export type InputMultiSelectProps = InputBaseProps<
  string[],
  HTMLInputElement,
  InputMultiSelectOwnProps,
  InputTextNative
>

// An option, or the "create" row for the text typed.
interface InputMultiSelectItem extends InputOption {
  create?: boolean
}

function scrollInputMultiSelectActive(list: HTMLUListElement, index: number): void {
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

function InputMultiSelectField(
  props: InputMultiSelectProps,
  ref: ForwardedRef<HTMLInputElement>
): ReactElement {
  const {
    creatable,
    defaultOpen,
    defaultValue,
    disabled,
    emptyText,
    error,
    label,
    locked,
    max,
    name,
    options: optionsProp,
    placeholder,
    required,
    value: controlledValue,
    onValueChange
  } = props
  const options = optionsProp || []
  const t = useT()
  const id = inputId(props)
  const ariaLabel = props['aria-label']
  const [value, setValue] = useControlled(controlledValue, defaultValue || [])
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(Boolean(defaultOpen))
  const [active, setActive] = useState(0)
  const [message, setMessage] = useState('')
  const wrapRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const inputElementRef = useRef<HTMLInputElement | null>(null)
  const setRef = inputRef(ref, inputElementRef)
  const isFrozen = locked || disabled

  useDismiss(wrapRef, isOpen, () => setIsOpen(false))

  function getLabel(optionValue: string): string {
    const option = options.find((item) => item.value === optionValue)

    return option?.label ?? optionValue
  }

  const raw = query.trim()
  const search = norm(raw)
  const isFull = value.length >= (max ?? Infinity)
  let items: InputMultiSelectItem[] = options.filter((option) => {
    const isPicked = value.indexOf(option.value) >= 0
    const isMatch = !search || norm(option.label).indexOf(search) >= 0

    return !isPicked && isMatch
  })

  if (creatable && raw) {
    const isOption = options.some((option) => norm(option.label) === search || norm(option.value) === search)
    const isValue = value.some((item) => norm(getLabel(item)) === search)

    if (!isOption && !isValue) {
      items = items.concat([{
        value: raw,
        label: raw,
        create: true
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

    scrollInputMultiSelectActive(list, current)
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

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()

        if (isShown) {
          setActive(Math.min(current + 1, items.length - 1))
        } else {
          setIsOpen(true)
          setActive(0)
        }

        break

      case 'ArrowUp':
        event.preventDefault()
        setActive(Math.max(current - 1, 0))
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
          setIsOpen(false)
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
    setIsOpen(true)
    setActive(0)
  }

  function onWrapBlur(event: FocusEvent<HTMLDivElement>): void {
    if (wrapRef.current && !wrapRef.current.contains(event.relatedTarget)) {
      setIsOpen(false)
    }
  }

  function onBoxClick(event: MouseEvent<HTMLDivElement>): void {
    if (isFrozen) {
      return
    }

    const isButton = Boolean((event.target as HTMLElement).closest('button'))

    if (!isButton && inputElementRef.current) {
      inputElementRef.current.focus()
      setIsOpen(true)
    }
  }

  function renderMark(option: InputOption): ReactNode {
    const index = search ? norm(option.label).indexOf(search) : -1

    if (index < 0) {
      return option.label
    }

    return [
      option.label.slice(0, index),
      h('mark', {
        key: 'm',
        className: 'gds-match'
      }, option.label.slice(index, index + search.length)),
      option.label.slice(index + search.length)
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
      h('span', {
        className: 'gds-tag-label',
        title: text
      }, text),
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

  function renderOptionContent(option: InputMultiSelectItem): ReactElement {
    if (option.create) {
      return h('span', null, t('multiSelect.create', { name: option.label }))
    }

    return h('span', null, renderMark(option))
  }

  function renderOption(option: InputMultiSelectItem, index: number): ReactElement {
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

    return h('li', {
      key: prefix + option.value,
      'aria-disabled': option.disabled || undefined,
      'aria-selected': false,
      className: cx('gds-option', index === current && 'is-active'),
      id: `${id}-o${index}`,
      role: 'option',
      onClick,
      onPointerDown,
      onPointerMove
    },
      renderOptionContent(option),
      option.create && h(Icon, { name: 'plus' })
    )
  }

  function renderItems(): ReactNode {
    if (items.length) {
      return items.map(renderOption)
    }

    return h('li', {
      className: 'gds-option gds-empty',
      role: 'presentation'
    }, emptyText || t('multiSelect.empty'))
  }

  const attrs: InputHTMLAttributes<HTMLInputElement> & RefAttributes<HTMLInputElement> = {
    ...inputAttrs(props, id, {
      autoComplete: 'off',
      type: 'text'
    }),
    ref: setRef,
    'aria-activedescendant': isShown && items[current] ? `${id}-o${current}` : undefined,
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

  return inputWrap(props, id, h('div', {
    ref: wrapRef,
    className: 'gds-pop-wrap',
    onBlur: onWrapBlur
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
      'aria-labelledby': !ariaLabel && label ? `${id}-label` : undefined,
      'aria-multiselectable': true,
      className: 'gds-pop gds-list',
      id: `${id}-l`,
      role: 'listbox'
    }, renderItems()),
    h('div', {
      'aria-live': 'polite',
      className: 'gds-sr'
    }, message),
    inputHidden(name, value, disabled)
  ))
}

const InputMultiSelect: ForwardRefExoticComponent<InputMultiSelectProps & RefAttributes<HTMLInputElement>> =
  inputField<string[], HTMLInputElement, InputMultiSelectProps>(InputMultiSelectField, {
    empty: [],
    pick: true
  })

Input.MultiSelect = InputMultiSelect

export { InputMultiSelect }
