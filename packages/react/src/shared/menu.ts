import type { IconName } from '../../../core/src/icons'
import { cx } from '../../../core/src/utils'
import { Icon } from './icon'
import { h, useEffect, useRef } from './react'
import type { ActionTone } from './types'
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, ReactElement } from 'react'

export interface MenuAction {
  disabled?: boolean
  icon?: IconName
  label: string
  shortcut?: string
  tone?: ActionTone
  type?: undefined
  onSelect?: () => void
}

export interface MenuLabel {
  label: string
  type: 'label'
}

export interface MenuSeparator {
  type: 'separator'
}

export type MenuItem =
  | MenuAction
  | MenuLabel
  | MenuSeparator

export interface MenuProps {
  autoFocus?: boolean
  className?: string
  items: MenuItem[]
  label?: string
  style?: CSSProperties
  /** Receives true when the focus should go back to the trigger */
  onClose: (restoreFocus: boolean) => void
}

const MENU_ITEM = '[role="menuitem"]:not([aria-disabled="true"])'

function renderMenuAction(
  item: MenuAction,
  index: number,
  onClose: (restoreFocus: boolean) => void
): ReactElement {
  function onClick(): void {
    if (item.disabled) {
      return
    }

    item.onSelect?.()

    onClose(true)
  }

  return h('button', {
    key: index,
    'aria-disabled': item.disabled || undefined,
    className: cx('gds-menu-item', item.tone === 'danger' && 'is-danger'),
    role: 'menuitem',
    tabIndex: -1,
    type: 'button',
    onClick
  },
    item.icon && h(Icon, { name: item.icon }),
    h('span', { className: 'gds-menu-text' }, item.label),
    item.shortcut && h('kbd', { className: 'gds-menu-kbd' }, item.shortcut)
  )
}

function renderMenuItem(
  item: MenuItem,
  index: number,
  onClose: (restoreFocus: boolean) => void
): ReactElement {
  if (item.type === 'separator') {
    return h('div', {
      key: index,
      className: 'gds-menu-sep',
      role: 'separator'
    })
  }

  if (item.type === 'label') {
    return h('div', {
      key: index,
      className: 'gds-menu-label'
    },
      item.label
    )
  }

  return renderMenuAction(item, index, onClose)
}

function Menu(props: MenuProps): ReactElement {
  const {
    autoFocus,
    className,
    items,
    label,
    style,
    onClose
  } = props
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!autoFocus || !rootRef.current) {
      return
    }

    const first = rootRef.current.querySelector<HTMLElement>(MENU_ITEM)

    first?.focus()
  }, [])

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
    if (!rootRef.current) {
      return
    }

    const { key } = event
    const nodes = rootRef.current.querySelectorAll<HTMLElement>(MENU_ITEM)
    const elements = Array.from(nodes)
    const count = elements.length
    const index = elements.findIndex((element) => element === document.activeElement)
    let next: HTMLElement | undefined

    switch (key) {
      case 'ArrowDown':
        next = elements[(index + 1) % count]
        break

      case 'ArrowUp':
        next = elements[(index - 1 + count) % count]
        break

      case 'Home':
        next = elements[0]
        break

      case 'End':
        next = elements[count - 1]
        break

      case 'Escape':
        event.preventDefault()
        onClose(true)

        return

      case 'Tab':
        onClose(false)

        return
    }

    if (next) {
      event.preventDefault()
      next.focus()
    }
  }

  return h('div', {
    ref: rootRef,
    'aria-label': label,
    className: cx('gds-pop gds-menu', className),
    role: 'menu',
    style,
    onKeyDown
  },
    items.map((item, index) => renderMenuItem(item, index, onClose))
  )
}

export { Menu }
