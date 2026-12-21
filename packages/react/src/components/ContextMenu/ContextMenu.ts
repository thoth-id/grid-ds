import { cx } from '../../../../web/src/utils'
import { useDismissal, usePlacement } from '../../shared/anchor'
import { lastInputWasPointer } from '../../../../web/src/focus'
import { Menu, useMenuInput } from '../../shared/menu'
import type { MenuItem } from '../../shared/menu'
import { h, useRef, useState } from '../../shared/react'
import type {
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  ReactElement,
  ReactNode
} from 'react'

export interface ContextMenuPosition {
  x: number
  y: number
}

export interface ContextMenuProps {
  children?: ReactNode
  className?: string
  defaultPosition?: ContextMenuPosition
  items: MenuItem[]
  label?: string
}

interface ContextMenuState extends ContextMenuPosition {
  isUser?: boolean
}

function ContextMenu(props: ContextMenuProps): ReactElement {
  const {
    children,
    className,
    defaultPosition,
    items,
    label
  } = props
  const [position, setPosition] = useState<ContextMenuState | null>(
    defaultPosition || null
  )
  const anchorRef = useRef<HTMLDivElement>(null)
  const areaRef = useRef<HTMLDivElement>(null)

  useMenuInput()

  function onClose(): void {
    setPosition(null)
  }

  useDismissal(anchorRef, position !== null, onClose)
  usePlacement(() => anchorRef.current?.querySelector<HTMLElement>('.gds-menu') ?? null, position !== null)

  function onContextMenu(event: ReactMouseEvent<HTMLDivElement>): void {
    event.preventDefault()

    if (!areaRef.current) {
      return
    }

    // A contextmenu event that follows a key (Ctrl+Return on macOS, the Menu key on Windows)
    // carries the corner of the focused element; it opens where the keys below open it.
    if (!lastInputWasPointer(areaRef.current.ownerDocument)) {
      setPosition({
        isUser: true,
        x: 0,
        y: 0
      })

      return
    }

    const rect = areaRef.current.getBoundingClientRect()

    setPosition({
      isUser: true,
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    })
  }

  // Shift+F10 and the Menu key open it at the top left corner of the area, as in grid-gpui,
  // which cannot know where the focused element is. Their default is prevented, so no
  // contextmenu event follows.
  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
    if (event.key !== 'ContextMenu' && !(event.key === 'F10' && event.shiftKey)) {
      return
    }

    event.preventDefault()
    setPosition({
      isUser: true,
      x: 0,
      y: 0
    })
  }

  return h('div', {
    ref: areaRef,
    className: cx('gds-context', className),
    onContextMenu,
    onKeyDown
  },
    children,
    position && h('div', {
      ref: anchorRef,
      className: 'gds-context-anchor',
      style: {
        left: position.x,
        top: position.y
      }
    },
      h(Menu, {
        autoFocus: position.isUser ?? false,
        items,
        label,
        style: {
          left: 0,
          top: 0
        },
        onClose
      })
    )
  )
}

export { ContextMenu }
