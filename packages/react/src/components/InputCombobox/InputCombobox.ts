import { cx, norm } from '../../../../core/src/utils'
import { Input } from '../Input/Input'
import { useControlled, useDismiss, useOpen } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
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
import type { InputOption } from '../InputSelect/InputSelect'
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
  options: InputOption[]
  onClose?: () => void
  onOpen?: () => void
}

export type InputComboboxProps = InputBaseProps<string | null, HTMLInputElement, InputComboboxOwnProps, InputTextNative>

export interface InputComboboxEmptyProps {
  children?: ReactNode
}

export interface InputComboboxComponent extends InputComponent<InputComboboxProps, HTMLInputElement> {
  Empty: (props: InputComboboxEmptyProps) => ReactElement
}

const InputComboboxEmpty = createPart('InputComboboxEmpty')

function scrollInputComboboxActive(list: HTMLUListElement, index: number): void {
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

function getInputComboboxShown(
  options: InputOption[],
  search: string,
  isSelectedQuery: boolean
): InputOption[] {
  if (!search || isSelectedQuery) {
    return options
  }

  return options.filter((option) => norm(option.label).indexOf(search) >= 0)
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
    onValueChange
  } = props
  const defaultValue = defaultValueProp ?? null
  const options = optionsProp || []
  const t = useT()
  const empty = findPart(children, InputComboboxEmpty)
  const id = inputId(props)
  const [value, setValue] = useControlled(controlledValue, defaultValue)
  const selected = options.find((option) => option.value === value)
  const selectedLabel = selected ? selected.label : null
  const [query, setQuery] = useState(defaultQuery ?? selectedLabel ?? '')
  const [isOpen, setIsOpen, resetOpen] = useOpen({
    defaultOpen,
    open,
    onClose,
    onOpen
  })
  const [active, setActive] = useState(0)
  const wrapRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const previousRef = useRef(value)
  const isFrozen = locked || disabled
  const isShown = isOpen && !isFrozen
  const trimmed = query.trim()
  const search = norm(trimmed)
  const isSelectedQuery = Boolean(selected && query === selected.label)
  const shown = getInputComboboxShown(options, search, isSelectedQuery)
  const hasActive = isShown && Boolean(shown[active])

  useDismiss(wrapRef, isShown, () => setIsOpen(false))

  useEffect(() => {
    if (isFrozen && isOpen) {
      resetOpen(false)
    }
  }, [isFrozen])

  useEffect(() => {
    if (previousRef.current === value) {
      return
    }

    previousRef.current = value
    setQuery(selectedLabel ?? '')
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

    if (!isShown || !list) {
      return
    }

    scrollInputComboboxActive(list, active)
  }, [active, isShown])

  function change(next: string | null): void {
    setValue(next)
    onValueChange?.(next)
  }

  function choose(option: InputOption | undefined): void {
    if (!option || option.disabled) {
      return
    }

    previousRef.current = option.value

    if (option.value !== value) {
      change(option.value)
    }

    setQuery(option.label)
    setIsOpen(false)
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    inputCall(props, 'onKeyDown', event)

    if (isFrozen) {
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
          setIsOpen(true)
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
          setIsOpen(false)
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
    setIsOpen(true)
    setActive(0)

    const isTypedEmpty = !typed
    const hasValue = value !== null && value !== undefined

    if (isTypedEmpty && hasValue) {
      previousRef.current = null
      change(null)
    }
  }

  function onClick(): void {
    if (!isFrozen) {
      setIsOpen(true)
    }
  }

  function onBlur(event: FocusEvent<HTMLInputElement>): void {
    const isOutside = !wrapRef.current?.contains(event.relatedTarget)

    setQuery(selectedLabel ?? '')

    if (isOutside) {
      setIsOpen(false)
    }

    inputCall(props, 'onBlur', event)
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

  function renderOption(option: InputOption, index: number): ReactElement {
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

    return h('li', {
      key: option.value,
      'aria-disabled': option.disabled || undefined,
      'aria-selected': isSelected,
      className: cx('gds-option', index === active && 'is-active'),
      id: `${id}-o${index}`,
      role: 'option',
      onClick: onOptionClick,
      onPointerDown,
      onPointerMove
    },
      h('span', null, renderMark(option)),
      isSelected && h(Icon, { name: 'check' })
    )
  }

  function renderItems(): ReactNode {
    if (shown.length) {
      return shown.map(renderOption)
    }

    return h('li', {
      className: 'gds-option gds-empty',
      role: 'presentation'
    },
      empty ? empty.props.children : t('combobox.empty')
    )
  }

  const attrs: InputHTMLAttributes<HTMLInputElement> & RefAttributes<HTMLInputElement> = {
    ...inputAttrs(props, id, {
      autoComplete: 'off',
      type: 'text'
    }),
    ref,
    'aria-activedescendant': hasActive ? `${id}-o${active}` : undefined,
    'aria-autocomplete': 'list',
    'aria-controls': `${id}-l`,
    'aria-expanded': isShown,
    className: 'gds-input gds-combo-input',
    name: undefined,
    role: 'combobox',
    value: query,
    onBlur,
    onChange: inputChain(props, 'onChange', onInputChange),
    onClick: inputChain(props, 'onClick', onClick),
    onKeyDown
  }
  const input = h('input', attrs)
  const combo = h('div', { className: 'gds-combo' },
    h(Icon, {
      className: 'gds-combo-icon',
      name: 'search'
    }),
    input
  )

  const wrap = h('div', {
    ref: wrapRef,
    className: 'gds-pop-wrap'
  },
    inputBox(props, combo),
    isShown && h('ul', {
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
