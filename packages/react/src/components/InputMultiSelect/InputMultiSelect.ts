import { cx, norm } from '../../../../core/src/utils'
import { Input } from '../Input/Input'
import { useControlled, useDismiss, useOpen } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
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
import type { InputOption } from '../InputSelect/InputSelect'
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
  options: InputOption[]
  onClose?: () => void
  onOpen?: () => void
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
    onValueChange
  } = props
  const options = optionsProp || []
  const t = useT()
  const empty = findPart(children, InputMultiSelectEmpty)
  const id = inputId(props)
  const ariaLabel = props['aria-label']
  const [value, setValue] = useControlled(controlledValue, defaultValue || [])
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useOpen({
    defaultOpen,
    open,
    onClose,
    onOpen
  })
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
    const nextActive = Math.min(current + 1, items.length - 1)
    const previousActive = Math.max(current - 1, 0)

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()

        if (isShown) {
          setActive(nextActive)
        } else {
          setIsOpen(true)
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

    const isButton = event.target instanceof Element && Boolean(event.target.closest('button'))

    if (!isButton && inputElementRef.current) {
      inputElementRef.current.focus()
      setIsOpen(true)
    }
  }

  function renderMark(option: InputOption): ReactNode {
    if (!search) {
      return option.label
    }

    const index = norm(option.label).indexOf(search)

    if (index < 0) {
      return option.label
    }

    const end = index + search.length
    const before = option.label.slice(0, index)
    const match = option.label.slice(index, end)
    const after = option.label.slice(end)

    return [
      before,
      h('mark', {
        key: 'm',
        className: 'gds-match'
      },
        match
      ),
      after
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
      },
        text
      ),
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
