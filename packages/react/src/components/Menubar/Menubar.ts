import { cx } from '../../../../core/src/utils'
import { useControlled, useDismiss } from '../../shared/hooks'
import { Menu } from '../../shared/menu'
import type { MenuItem } from '../../shared/menu'
import { h, useRef, useState } from '../../shared/react'
import type {
  FocusEvent as ReactFocusEvent,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement
} from 'react'

export interface MenubarMenu {
  items: MenuItem[]
  label: string
  /** Stable id of the menu, for `value`. Defaults to its index as a string. */
  value?: string
}

export interface MenubarProps {
  className?: string
  /** `value` of the menu that starts open. */
  defaultValue?: string | null
  label?: string
  menus: MenubarMenu[]
  /** `value` of the open menu, or `null` when all are closed. */
  value?: string | null
  /** Runs when the user opens, switches or closes a menu. */
  onValueChange?: (value: string | null) => void
}

const MENUBAR_ITEMS = '[role="menu"] [role="menuitem"]:not([aria-disabled="true"])'

const MENUBAR_NAV_KEYS = ['ArrowLeft', 'ArrowRight', 'Home', 'End']

const MENUBAR_TRIGGER_KEYS = ['ArrowDown', 'ArrowUp', 'Enter', ' ']

function getMenubarTarget(key: string, index: number, count: number): number {
  if (key === 'ArrowRight') {
    return (index + 1) % count
  }

  if (key === 'ArrowLeft') {
    return (index - 1 + count) % count
  }

  if (key === 'Home') {
    return 0
  }

  return count - 1
}

function menuValue(menu: MenubarMenu, index: number): string {
  return menu.value ?? String(index)
}

function Menubar(props: MenubarProps): ReactElement {
  const {
    className,
    defaultValue,
    label,
    menus: menusProp,
    value: valueProp,
    onValueChange
  } = props
  const menus = menusProp || []
  const [openValue, setValue] = useControlled<string | null>(valueProp, defaultValue ?? null)
  const openIndex = openValue === null
    ? -1
    : menus.findIndex((menu, index) => menuValue(menu, index) === openValue)
  const [currentIndex, setCurrentIndex] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonsRef = useRef<(HTMLButtonElement | null)[]>([])
  const isKeyboardRef = useRef(false)

  function setOpenIndex(index: number): void {
    const next = index < 0 ? null : menuValue(menus[index], index)

    if (next === openValue) {
      return
    }

    setValue(next)
    onValueChange?.(next)
  }

  function onDismiss(): void {
    setOpenIndex(-1)
  }

  useDismiss(rootRef, openIndex >= 0, onDismiss)

  function show(index: number, isKeyboard: boolean): void {
    isKeyboardRef.current = isKeyboard
    setCurrentIndex(index)
    setOpenIndex(index)
  }

  function onBlur(event: ReactFocusEvent<HTMLDivElement>): void {
    const {
      relatedTarget
    } = event
    const isOutside = relatedTarget instanceof Node
      && rootRef.current !== null
      && !rootRef.current.contains(relatedTarget)

    if (openIndex >= 0 && isOutside) {
      setOpenIndex(-1)
    }
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
    const {
      key
    } = event

    if (!MENUBAR_NAV_KEYS.includes(key)) {
      return
    }

    const isInMenu = event.target instanceof Element
      && event.target.closest('[role="menu"]') !== null
    const isEdgeKey = key === 'Home' || key === 'End'

    if (isInMenu && isEdgeKey) {
      return
    }

    const buttons = buttonsRef.current
    const index = event.target instanceof HTMLButtonElement
      ? buttons.indexOf(event.target)
      : -1
    const current = isInMenu ? openIndex : index

    if (current < 0) {
      return
    }

    const target = getMenubarTarget(key, current, menus.length)

    event.preventDefault()

    if (openIndex >= 0) {
      show(target, true)
    } else {
      setCurrentIndex(target)
      buttons[target]?.focus()
    }
  }

  function renderMenu(menu: MenubarMenu, index: number): ReactElement {
    const isOpen = openIndex === index

    function setButton(element: HTMLButtonElement | null): void {
      buttonsRef.current[index] = element
    }

    function onFocus(): void {
      setCurrentIndex(index)
    }

    function onClick(): void {
      if (isOpen) {
        setOpenIndex(-1)
      } else {
        show(index, false)
      }
    }

    function onPointerEnter(event: ReactPointerEvent<HTMLButtonElement>): void {
      const isOtherMenu = openIndex >= 0 && openIndex !== index

      if (isOtherMenu && event.pointerType === 'mouse') {
        show(index, false)
      }
    }

    function onTriggerKeyDown(
      event: ReactKeyboardEvent<HTMLButtonElement>
    ): void {
      if (!MENUBAR_TRIGGER_KEYS.includes(event.key)) {
        return
      }

      event.preventDefault()

      if (!isOpen) {
        show(index, true)

        return
      }

      const wrapper = event.currentTarget.parentElement
      const list = wrapper?.querySelectorAll<HTMLElement>(MENUBAR_ITEMS) ?? []
      let targetIndex = 0

      if (event.key === 'ArrowUp') {
        targetIndex = list.length - 1
      }

      const target = list[targetIndex]

      target?.focus()
    }

    function onClose(shouldRefocus: boolean): void {
      const button = buttonsRef.current[index]

      setOpenIndex(-1)

      if (shouldRefocus && button) {
        button.focus()
      }
    }

    return h('div', {
      key: index,
      className: 'gds-pop-wrap gds-menubar-menu'
    },
      h('button', {
        ref: setButton,
        'aria-expanded': isOpen,
        'aria-haspopup': 'menu',
        className: 'gds-menubar-trigger',
        role: 'menuitem',
        tabIndex: currentIndex === index ? 0 : -1,
        type: 'button',
        onClick,
        onFocus,
        onKeyDown: onTriggerKeyDown,
        onPointerEnter
      },
        menu.label
      ),
      isOpen && h(Menu, {
        autoFocus: isKeyboardRef.current,
        className: 'gds-menubar-pop',
        items: menu.items,
        label: menu.label,
        onClose
      })
    )
  }

  return h('div', {
    ref: rootRef,
    'aria-label': label,
    className: cx('gds-menubar', className),
    role: 'menubar',
    onBlur,
    onKeyDown
  },
    menus.map(renderMenu)
  )
}

export { Menubar }
