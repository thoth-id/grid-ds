import { overlayChain } from '../../../../web/src/focus'
import { getMenuKeyTarget, getMenuPointerTarget } from '../../../../web/src/menu'
import type { MenuOpenAt, MenuPoint } from '../../../../web/src/menu'
import { cx } from '../../../../web/src/utils'
import { useAnchor } from '../../shared/anchor'
import { warnOnce } from '../../shared/dev'
import { useIsoLayoutEffect } from '../../shared/hooks'
import { MenuPanel, useMenuInput } from '../../shared/menu'
import type { MenuItem } from '../../shared/menu'
import { createOverlayTrigger } from '../../shared/overlays'
import type { OverlayTriggerProps } from '../../shared/overlays'
import { findPart, warnLooseParts } from '../../shared/parts'
import { React, h, useEffect, useId, useRef, useState } from '../../shared/react'
import type { OpenHandle } from '../../shared/types'
import type {
  ForwardRefExoticComponent,
  ForwardedRef,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  ReactElement,
  ReactNode,
  RefAttributes
} from 'react'

export type { MenuOpenAt }

export interface MenuProps {
  /** Which edge of the trigger the menu lines up with. Ignored when it opens at a point. */
  align?: 'start' | 'end'
  /** `Menu.Trigger` and `Menu.Content`. Without a trigger the menu opens from code or from `menuContextProps`. */
  children?: ReactNode
  className?: string
  defaultOpen?: boolean
  /** Controlled state. The menu asks to change it through `onOpen` and `onClose`. */
  open?: boolean
  onClose?: () => void
  onOpen?: () => void
}

/** What `ref.current` gives: `open()` at the trigger, `open({ x, y, returnTo })` at a viewport point, `close()`. */
export interface MenuHandle extends OpenHandle {
  /** `x` and `y` are viewport coordinates. `returnTo` gets the focus back on close; it defaults to the trigger. */
  open: (at?: MenuOpenAt) => void
}

export type MenuTriggerProps = OverlayTriggerProps

export interface MenuContentProps {
  items: MenuItem[]
  /** Accessible name of the menu. Defaults to the `aria-label` of the trigger, then to the trigger itself. */
  label?: string
}

export interface MenuComponent extends ForwardRefExoticComponent<MenuProps & RefAttributes<MenuHandle>> {
  Content: (props: MenuContentProps) => null
  Trigger: (props: MenuTriggerProps) => ReactElement
}

/** What `menuContextProps` spreads on the element that has the context menu. */
export interface MenuContextProps {
  onContextMenu: (event: ReactMouseEvent<HTMLElement>) => void
  onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => void
}

interface MenuTriggerAttributes {
  'aria-controls'?: string
  'aria-expanded'?: boolean
  'aria-haspopup'?: 'menu'
  'aria-label'?: string
  id?: string
  onClick?: (event: ReactMouseEvent) => void
  onKeyDown?: (event: ReactKeyboardEvent) => void
}

const MENU_OPEN_KEYS = ['ArrowDown', 'Enter', ' ']

const MenuTrigger = createOverlayTrigger('MenuTrigger')

// Read by Menu, which renders the panel itself; on its own it renders nothing.
function MenuContent(): null {
  return null
}

function MenuField(props: MenuProps, ref: ForwardedRef<MenuHandle>): ReactElement {
  const {
    align,
    children,
    className,
    defaultOpen,
    open,
    onClose,
    onOpen
  } = props
  const autoId = useId()
  const triggerId = useId()
  const [point, setPoint] = useState<MenuPoint | null>(null)
  const returnToRef = useRef<HTMLElement | null>(null)
  const triggerPart = findPart<MenuTriggerProps>(children, MenuTrigger)
  const contentPart = findPart<MenuContentProps>(children, MenuContent)
  const anchor = useAnchor({
    defaultOpen,
    getTrigger,
    open,
    point,
    onClose,
    onOpen
  })
  const isOpen = anchor.open
  const child = triggerPart?.props.children
  const source = React.isValidElement<MenuTriggerAttributes>(child) ? child : undefined
  const hasName = Boolean(contentPart?.props.label ?? source?.props['aria-label'])
  const latestRef = useRef({ close: anchor.hide, open: openAt })

  useMenuInput()

  warnLooseParts('Menu', children, [MenuTrigger, MenuContent], [MenuTrigger, MenuContent])

  if (!contentPart) {
    warnOnce('Menu:content', 'Menu has no content. Put the items in Menu.Content.')
  }

  useIsoLayoutEffect(() => {
    latestRef.current = { close: anchor.hide, open: openAt }
  })

  React.useImperativeHandle(ref, () => ({
    close: () => latestRef.current.close(),
    open: (at) => latestRef.current.open(at)
  }), [])

  useEffect(() => {
    if (!isOpen) {
      returnToRef.current = null
    }
  }, [isOpen])

  function getTrigger(): HTMLElement | null {
    const returnTo = returnToRef.current

    if (returnTo?.isConnected) {
      return returnTo
    }

    const first = triggerPart ? anchor.wrap.current?.firstElementChild : null

    return first instanceof HTMLElement ? first : null
  }

  function openAt(at?: MenuOpenAt): void {
    returnToRef.current = at?.returnTo ?? null
    setPoint(at ? { x: at.x, y: at.y } : null)
    anchor.show()
  }

  function onTriggerClick(): void {
    returnToRef.current = null
    setPoint(null)
    anchor.toggle()
  }

  function getTriggerAttributes(element: ReactElement<MenuTriggerAttributes>): MenuTriggerAttributes {
    function onKeyDown(event: ReactKeyboardEvent): void {
      element.props.onKeyDown?.(event)

      if (event.defaultPrevented || isOpen || !MENU_OPEN_KEYS.includes(event.key)) {
        return
      }

      event.preventDefault()
      openAt()
    }

    return {
      'aria-controls': autoId,
      'aria-expanded': isOpen,
      'aria-haspopup': 'menu',
      id: element.props.id ?? triggerId,
      onClick: overlayChain(element, onTriggerClick),
      onKeyDown
    }
  }

  return h('div', {
    ...anchor.props,
    ref: anchor.wrap,
    className: cx(source ? 'gds-pop-wrap gds-inline' : 'gds-menu-root', className)
  },
    source && React.cloneElement(source, getTriggerAttributes(source)),
    isOpen && contentPart && h(MenuPanel, {
      key: point ? point.x + ',' + point.y : 'trigger',
      autoFocus: anchor.user.current,
      className: cx(point && 'gds-menu--point', !point && align === 'end' && 'is-end'),
      id: autoId,
      items: contentPart.props.items,
      label: contentPart.props.label ?? source?.props['aria-label'],
      labelledBy: source && !hasName ? source.props.id ?? triggerId : undefined,
      style: point ? { left: point.x, top: point.y } : undefined,
      onClose: anchor.close
    })
  )
}

const MenuBase = React.forwardRef<MenuHandle, MenuProps>(MenuField)

const Menu: MenuComponent = Object.assign(MenuBase, {
  Content: MenuContent,
  Trigger: MenuTrigger
})

/**
 * Props for any element that has a context menu: a right-click opens the `Menu` of `ref` at the pointer;
 * Shift+F10, the Menu key and Ctrl+Return on macOS open it at the bottom left corner of the focused element.
 * Editable text keeps the native menu, and the focus goes back to where it was when the menu closes.
 */
function menuContextProps(ref: { current: MenuHandle | null }): MenuContextProps {
  function onContextMenu(event: ReactMouseEvent<HTMLElement>): void {
    const at = event.defaultPrevented ? null : getMenuPointerTarget(event, event.target, event.currentTarget)

    if (!at || !ref.current) {
      return
    }

    event.preventDefault()
    ref.current.open(at)
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLElement>): void {
    const at = event.defaultPrevented ? null : getMenuKeyTarget(event, event.target, event.currentTarget)

    if (!at || !ref.current) {
      return
    }

    event.preventDefault()
    ref.current.open(at)
  }

  return { onContextMenu, onKeyDown }
}

export { Menu, MenuContent, MenuTrigger, menuContextProps }
