import { lastInputWasPointer, trackInputKind } from '../../../web/src/focus'
import type { IconName } from '../../../web/src/icons'
import { shortcutKeys } from '../../../web/src/keyboard'
import { cx } from '../../../web/src/utils'
import { Icon } from './icon'
import { h, useEffect, useRef } from './react'
import type { ActionTone } from './types'
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent, ReactElement } from 'react'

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

export interface MenuPanelProps {
  autoFocus?: boolean
  className?: string
  id?: string
  items: MenuItem[]
  label?: string
  /** Id of the element that names the menu, when there is no `label`. */
  labelledBy?: string
  style?: CSSProperties
  /** Receives true when the focus should go back to the trigger */
  onClose: (restoreFocus: boolean) => void
}

const MENU_ITEM = '[role="menuitem"]:not([aria-disabled="true"])'
const MENU_AHEAD_MS = 700
const MENU_CHAR = /^[^\s\p{Cc}]$/u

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
    item.shortcut && renderShortcut(item.shortcut)
  )
}

export function renderShortcut(shortcut: string, className?: string): ReactElement {
  return h('kbd', { 'aria-hidden': true, className: cx('gds-menu-kbd', className) },
    shortcutKeys(shortcut).map((key, index) =>
      h('kbd', { key: index, className: 'gds-kbd' }, key)
    )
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

/** Lets an open menu know whether a pointer opened it. Call it in the component that owns the menu. */
function useMenuInput(): void {
  useEffect(() => {
    trackInputKind(document)
  }, [])
}

function preventDefault(event: ReactMouseEvent): void {
  event.preventDefault()
}

function MenuPanel(props: MenuPanelProps): ReactElement {
  const {
    autoFocus,
    className,
    id,
    items,
    label,
    labelledBy,
    style,
    onClose
  } = props
  const rootRef = useRef<HTMLDivElement>(null)
  const aheadRef = useRef({ at: 0, text: '' })

  useEffect(() => {
    if (!autoFocus || !rootRef.current) {
      return
    }

    // Like native menus, a menu opened with the mouse marks no item until an arrow key.
    if (lastInputWasPointer(rootRef.current.ownerDocument)) {
      rootRef.current.focus({ preventScroll: true })

      return
    }

    const first = rootRef.current.querySelector<HTMLElement>(MENU_ITEM)

    first?.focus({ preventScroll: true })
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
        next = elements[index < 0 ? count - 1 : (index - 1 + count) % count]
        break

      case 'Home':
        next = elements[0]
        break

      case 'End':
        next = elements[count - 1]
        break

      case 'Escape':
        event.preventDefault()
        event.stopPropagation()
        onClose(true)

        return

      case 'Tab':
        onClose(false)

        return
    }

    if (next) {
      event.preventDefault()
      next.focus()

      return
    }

    if (!MENU_CHAR.test(key) || event.ctrlKey || event.metaKey || count === 0) {
      return
    }

    event.preventDefault()

    const now = Date.now()
    const ahead = aheadRef.current

    ahead.text = (now - ahead.at > MENU_AHEAD_MS ? '' : ahead.text) + key.toLowerCase()
    ahead.at = now

    const start = ahead.text.length === 1 ? index + 1 : Math.max(index, 0)

    for (let offset = 0; offset < count; offset++) {
      const candidate = elements[(start + offset) % count]
      const text = candidate.querySelector('.gds-menu-text')?.textContent ?? ''

      if (text.toLowerCase().startsWith(ahead.text)) {
        candidate.focus()

        break
      }
    }
  }

  return h('div', {
    ref: rootRef,
    'aria-label': label,
    'aria-labelledby': labelledBy,
    className: cx('gds-pop gds-menu', className),
    id,
    role: 'menu',
    style,
    tabIndex: -1,
    // The native menu would open over the panel.
    onContextMenu: preventDefault,
    onKeyDown
  },
    items.map((item, index) => renderMenuItem(item, index, onClose))
  )
}

export { MenuPanel, useMenuInput }
