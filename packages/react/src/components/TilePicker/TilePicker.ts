import type { IconName } from '../../../../core/src/icons'
import { controlsMove, controlsRove } from '../../../../core/src/keyboard'
import { cx } from '../../../../core/src/utils'
import { useControlled } from '../../shared/hooks'
import { Icon } from '../../shared/icon'
import { h, useEffect, useRef } from '../../shared/react'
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
  minWidth?: number
  size?: Size
}

export interface TilePickerRadioProps extends TilePickerBase {
  defaultValue?: string
  type?: 'radio'
  value?: string
  onValueChange?: (value: string) => void
}

export interface TilePickerCheckboxProps extends TilePickerBase {
  defaultValue?: string[]
  type: 'checkbox'
  value?: string[]
  onValueChange?: (value: string[]) => void
}

export type TilePickerProps = TilePickerRadioProps | TilePickerCheckboxProps

type TileValue = string[] | string | undefined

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

function TilePicker(props: TilePickerProps): ReactElement {
  const {
    aspect,
    className,
    columns,
    items: itemsProp,
    label,
    minWidth,
    size
  } = props
  const items = itemsProp || []
  const isMultiple = props.type === 'checkbox'
  const isIconOnly = size === 'sm' || size === 'lg'
  const fallback = isMultiple ? [] : undefined
  const rootRef = useRef<HTMLDivElement>(null)
  const [value, setValue] = useControlled<TileValue>(
    props.value,
    props.defaultValue ?? fallback
  )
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
    if (props.type === 'checkbox') {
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
      disabled: item.disabled,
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

  return h('div', {
    ref: rootRef,
    'aria-label': label,
    className: cx(
      'gds-tiles',
      isIconOnly && 'gds-tiles--icon',
      columns && 'has-cols',
      className
    ),
    role: isMultiple ? 'group' : 'radiogroup',
    style,
    onFocus,
    onKeyDown
  },
    items.map(renderTile)
  )
}

export { TilePicker }
