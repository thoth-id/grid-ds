import type { IconName } from '../../../../web/src/icons'
import { controlsMove, controlsRove } from '../../../../web/src/keyboard'
import { cx } from '../../../../web/src/utils'
import { FormCtx, useFormField } from '../../shared/forms'
import { useControlled } from '../../shared/hooks'
import { Icon } from '../../shared/icon'
import { inputHidden, inputWrap } from '../../shared/input'
import { React, h, useEffect, useRef } from '../../shared/react'
import type { Size } from '../../shared/types'
import type {
  CSSProperties,
  FocusEvent as ReactFocusEvent,
  KeyboardEvent as ReactKeyboardEvent,
  ReactElement,
  ReactNode
} from 'react'

export interface TileItem {
  description?: ReactNode
  disabled?: boolean
  icon?: IconName
  image?: string
  label: string
  preview?: ReactNode
  value: string
}

interface TilePickerBase {
  aspect?: string
  className?: string
  columns?: number
  items: TileItem[]
  label: string
  /** Ignores clicks and keys, keeps the focus and the form value */
  locked?: boolean
  minWidth?: number
  /** Inside a Form, binds the value by name; in a plain form, submits it */
  name?: string
  /** Inside a Form: an empty value is an error */
  required?: boolean
  size?: Size
}

/** One tile at a time: `value` is a string, empty in a Form until one is picked */
export interface TilePickerSingleProps extends TilePickerBase {
  defaultValue?: string
  multiple?: false
  value?: string
  onValueChange?: (value: string) => void
}

/** Several tiles: `value` is a string array */
export interface TilePickerMultipleProps extends TilePickerBase {
  defaultValue?: string[]
  multiple: true
  value?: string[]
  onValueChange?: (value: string[]) => void
}

export type TilePickerProps = TilePickerSingleProps | TilePickerMultipleProps

type TileValue = string[] | string | undefined

interface TileState {
  disabled?: boolean
  error?: string
  id?: string
  name?: string
  value: TileValue
  setValue: (value: TileValue) => void
}

interface TileBodyProps {
  picker: TilePickerProps
  state: TileState
}

const TILE_PICKER_SELECTOR = '.gds-tile'
const TILE_ICON_SIZE: Record<Size, number> = { sm: 20, md: 32, lg: 32 }
const TILE_MIN_WIDTH: Record<Size, number> = { sm: 52, md: 160, lg: 80 }

function isTileElement(target: EventTarget): target is Element {
  return target instanceof Element && target.matches(TILE_PICKER_SELECTOR)
}

function getTileValues(value: TileValue): string[] {
  if (Array.isArray(value)) {
    return value
  }

  return []
}

function getTileSingle(value: TileValue): string[] {
  if (typeof value === 'string' && value) {
    return [value]
  }

  return []
}

function renderTilePreview(item: TileItem, size: Size | undefined): ReactNode {
  if (item.preview) {
    return item.preview
  }

  if (item.image) {
    return h('img', {
      alt: '',
      draggable: false,
      src: item.image
    })
  }

  if (item.icon) {
    return h(Icon, {
      name: item.icon,
      size: TILE_ICON_SIZE[size ?? 'md']
    })
  }

  return null
}

function TileBody(body: TileBodyProps): ReactElement {
  const { picker: props, state } = body
  const {
    aspect,
    className,
    columns,
    items: itemsProp,
    label,
    locked,
    minWidth,
    required,
    size
  } = props
  const {
    disabled,
    error,
    id,
    name,
    setValue,
    value
  } = state
  const items = itemsProp || []
  const isMultiple = props.multiple === true
  const isIconOnly = size === 'sm' || size === 'lg'
  const rootRef = useRef<HTMLDivElement>(null)
  const style: CSSProperties & Record<`--${string}`, string | number> = {}

  useEffect(() => {
    if (rootRef.current) {
      controlsRove(rootRef.current, TILE_PICKER_SELECTOR, document.activeElement)
    }
  })

  function isOn(itemValue: string): boolean {
    if (isMultiple) {
      return getTileValues(value).includes(itemValue)
    }

    return value === itemValue
  }

  function pick(itemValue: string): void {
    if (locked) {
      return
    }

    if (props.multiple) {
      const current = getTileValues(value)
      let nextValue = current.concat(itemValue)

      if (isOn(itemValue)) {
        nextValue = current.filter((currentValue) => currentValue !== itemValue)
      }

      setValue(nextValue)
      props.onValueChange?.(nextValue)

      return
    }

    if (itemValue === value) {
      return
    }

    setValue(itemValue)
    props.onValueChange?.(itemValue)
  }

  function onFocus(event: ReactFocusEvent<HTMLDivElement>): void {
    if (rootRef.current && isTileElement(event.target)) {
      controlsRove(rootRef.current, TILE_PICKER_SELECTOR, event.target)
    }
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
    if (!rootRef.current || !isTileElement(event.target)) {
      return
    }

    const next = controlsMove(rootRef.current, TILE_PICKER_SELECTOR, event, true)
    const itemValue = next?.getAttribute('data-v')

    if (!isMultiple && typeof itemValue === 'string') {
      pick(itemValue)
    }
  }

  function renderTile(item: TileItem): ReactElement {
    const isChecked = isOn(item.value)

    function onClick(): void {
      pick(item.value)
    }

    return h('button', {
      key: item.value,
      'aria-checked': isChecked,
      'aria-label': isIconOnly ? item.label : undefined,
      className: cx('gds-tile', isChecked && 'is-on'),
      'data-v': item.value,
      disabled: item.disabled || disabled,
      role: isMultiple ? 'checkbox' : 'radio',
      tabIndex: -1,
      title: isIconOnly ? item.label : undefined,
      type: 'button',
      onClick
    },
      h('span', { className: 'gds-tile-pic' },
        renderTilePreview(item, size),
        !isIconOnly && isChecked && h('span', {
          'aria-hidden': true,
          className: 'gds-tile-mark'
        },
          h(Icon, {
            name: 'check',
            size: 14
          })
        )
      ),
      !isIconOnly && h('span', { className: 'gds-tile-text' },
        h('span', { className: 'gds-tile-title' },
          item.label
        ),
        item.description && h('span', { className: 'gds-tile-desc' },
          item.description
        )
      )
    )
  }

  if (columns) {
    style['--gds-cols'] = columns
  } else {
    const fallbackWidth = TILE_MIN_WIDTH[size ?? 'md']

    style['--gds-min'] = `${minWidth || fallbackWidth}px`
  }

  if (!isIconOnly) {
    style['--gds-aspect'] = aspect || '16/10'
  }

  const hidden = inputHidden(name, getTileValues(value).concat(getTileSingle(value)))
  const root = h('div', {
    ref: rootRef,
    'aria-describedby': error && id ? id + '-d' : undefined,
    'aria-label': label,
    'aria-readonly': (locked && !isMultiple) || undefined,
    'aria-required': (required && !isMultiple) || undefined,
    className: cx(
      'gds-tiles',
      isIconOnly && 'gds-tiles--icon',
      columns && 'has-cols',
      locked && 'is-locked',
      className
    ),
    role: isMultiple ? 'group' : 'radiogroup',
    style,
    onFocus,
    onKeyDown
  },
    items.map(renderTile),
    hidden
  )

  if (id === undefined) {
    return root
  }

  return inputWrap({ error }, id, root)
}

function TilePickerPlain(props: TilePickerProps): ReactElement {
  const [value, setValue] = useControlled<TileValue>(
    props.value,
    props.defaultValue
  )

  return h(TileBody, {
    picker: props,
    state: {
      name: props.name,
      setValue,
      value
    }
  })
}

function TilePickerBound(props: TilePickerProps): ReactElement {
  const field = useFormField<TileValue>({
    defaultValue: props.defaultValue,
    empty: props.multiple ? [] : '',
    label: props.label,
    name: props.name || '',
    pick: true,
    rules: props.required ? { required: true } : {},
    value: props.value
  })

  return h(TileBody, {
    picker: props,
    state: {
      disabled: field.disabled,
      error: field.error,
      id: field.id,
      name: field.name,
      setValue: field.setValue,
      value: field.value
    }
  })
}

function TilePicker(props: TilePickerProps): ReactElement {
  const isBound = Boolean(React.useContext(FormCtx)) && Boolean(props.name)

  return h(isBound ? TilePickerBound : TilePickerPlain, props)
}

export { TilePicker }
