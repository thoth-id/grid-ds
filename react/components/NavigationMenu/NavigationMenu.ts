import type { IconName } from '../../../core/lib/icons'
import { cx } from '../../../core/lib/utils'
import { useDismiss } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { h, useEffect, useId, useRef, useState } from '../../shared/react'
import type {
  CSSProperties,
  FocusEvent as ReactFocusEvent,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  MouseEventHandler,
  PointerEvent as ReactPointerEvent,
  ReactElement
} from 'react'

export interface NavigationLink {
  active?: boolean
  description?: string
  href?: string
  icon?: IconName
  label: string
  onClick?: MouseEventHandler<HTMLAnchorElement>
}

export interface NavigationItem {
  active?: boolean
  align?: 'start' | 'end'
  /** Panel columns, 1 or 2 (default 2 for more than 3 links). */
  columns?: 1 | 2
  href?: string
  label: string
  /** Items with links open a panel; items without are plain links. */
  links?: NavigationLink[]
  onClick?: MouseEventHandler<HTMLAnchorElement>
}

export interface NavigationMenuProps {
  className?: string
  /** Index of the item whose panel starts open. */
  defaultOpen?: number
  items: NavigationItem[]
  label?: string
}

type NavigationPanelStyle = CSSProperties & { '--cols': number | undefined }

function getNavigationColumns(item: NavigationItem): number | undefined {
  if (!item.links) {
    return undefined
  }

  if (item.columns) {
    return item.columns
  }

  return item.links.length > 3 ? 2 : 1
}

function getNavigationLinkTarget(
  links: HTMLElement[],
  key: string,
  index: number
): HTMLElement | null {
  if (key === 'ArrowDown' || key === 'ArrowRight') {
    return links[(index + 1) % links.length] ?? null
  }

  if (key === 'ArrowUp' || key === 'ArrowLeft') {
    return links[(index - 1 + links.length) % links.length] ?? null
  }

  if (key === 'Home') {
    return links[0] ?? null
  }

  if (key === 'End') {
    return links[links.length - 1] ?? null
  }

  return null
}

function getNavigationTopTarget(
  key: string,
  index: number,
  count: number
): number {
  if (key === 'ArrowRight') {
    return (index + 1) % count
  }

  if (key === 'ArrowLeft') {
    return (index - 1 + count) % count
  }

  if (key === 'Home') {
    return 0
  }

  if (key === 'End') {
    return count - 1
  }

  return -1
}

function renderNavigationLink(
  link: NavigationLink,
  index: number
): ReactElement {
  return h('li', { key: index },
    h('a', {
      'aria-current': link.active ? 'page' : undefined,
      className: 'gds-navmenu-link',
      href: link.href,
      onClick: link.onClick
    },
      link.icon && h(Icon, { name: link.icon }),
      h('span', { className: 'gds-navmenu-link-text' },
        h('span', { className: 'gds-navmenu-link-title' },
          link.label
        ),
        link.description && h('span', { className: 'gds-navmenu-link-desc' },
          link.description
        )
      )
    )
  )
}

function NavigationMenu(props: NavigationMenuProps): ReactElement {
  const {
    className,
    defaultOpen,
    items: itemsProp,
    label
  } = props
  const items = itemsProp || []
  const t = useT()
  const baseId = useId()
  const [openIndex, setOpenIndex] = useState(defaultOpen ?? -1)
  const rootRef = useRef<HTMLElement>(null)
  const timerRef = useRef(0)
  const isPinnedRef = useRef(false)
  const wantsFocusRef = useRef(false)

  function stop(): void {
    clearTimeout(timerRef.current)
  }

  function close(): void {
    stop()
    isPinnedRef.current = false
    setOpenIndex(-1)
  }

  function later(index: number, delay: number): void {
    stop()
    timerRef.current = setTimeout(() => {
      if (index < 0) {
        isPinnedRef.current = false
      }

      wantsFocusRef.current = false
      setOpenIndex(index)
    }, delay)
  }

  useDismiss(rootRef, openIndex >= 0, close)

  useEffect(() => {
    return stop
  }, [])

  function focusPanel(): void {
    const link = rootRef.current?.querySelector<HTMLElement>(
      '.gds-navmenu-panel a'
    )

    link?.focus()
  }

  useEffect(() => {
    if (!wantsFocusRef.current) {
      return
    }

    wantsFocusRef.current = false
    focusPanel()
  }, [openIndex])

  function getTops(): HTMLElement[] {
    if (!rootRef.current) {
      return []
    }

    return Array.from(rootRef.current.querySelectorAll<HTMLElement>('[data-top]'))
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLElement>): void {
    const { key } = event

    if (key === 'Escape' && openIndex >= 0) {
      event.preventDefault()

      const back = rootRef.current?.querySelector<HTMLElement>(
        `[data-top="${openIndex}"]`
      )

      close()
      back?.focus()

      return
    }

    const { target } = event

    if (!(target instanceof HTMLElement)) {
      return
    }

    const panel = target.closest('.gds-navmenu-panel')

    if (panel) {
      const links = Array.from(panel.querySelectorAll<HTMLElement>('a'))
      const to = getNavigationLinkTarget(links, key, links.indexOf(target))

      if (to) {
        event.preventDefault()
        to.focus()
      }

      return
    }

    const tops = getTops()
    const at = tops.indexOf(target)

    if (at < 0) {
      return
    }

    const next = getNavigationTopTarget(key, at, tops.length)

    if (next >= 0) {
      event.preventDefault()
      tops[next].focus()

      if (openIndex >= 0) {
        const nextItem = Number(tops[next].getAttribute('data-top'))

        if (items[nextItem].links) {
          setOpenIndex(nextItem)
        } else {
          close()
        }
      }

      return
    }

    if (key !== 'ArrowDown') {
      return
    }

    const topIndex = Number(target.getAttribute('data-top'))

    if (!items[topIndex].links) {
      return
    }

    event.preventDefault()
    isPinnedRef.current = true

    if (openIndex === topIndex) {
      focusPanel()
    } else {
      wantsFocusRef.current = true
      setOpenIndex(topIndex)
    }
  }

  function onBlur(event: ReactFocusEvent<HTMLElement>): void {
    const { relatedTarget } = event
    const isOutside = relatedTarget instanceof Node
      && rootRef.current !== null
      && !rootRef.current.contains(relatedTarget)

    if (openIndex >= 0 && isOutside) {
      close()
    }
  }

  function renderItem(item: NavigationItem, index: number): ReactElement {
    const { links } = item
    const isOn = openIndex === index
    const panelId = `${baseId}p${index}`
    const columns = getNavigationColumns(item)
    const panelStyle: NavigationPanelStyle = { '--cols': columns }

    function onPointerEnter(event: ReactPointerEvent<HTMLLIElement>): void {
      if (event.pointerType !== 'mouse') {
        return
      }

      if (links) {
        if (openIndex >= 0 && !isOn) {
          stop()
          wantsFocusRef.current = false
          setOpenIndex(index)
        } else if (!isOn) {
          later(index, 100)
        } else {
          stop()
        }

        return
      }

      if (openIndex >= 0 && !isPinnedRef.current) {
        later(-1, 150)
      }
    }

    function onPointerLeave(event: ReactPointerEvent<HTMLLIElement>): void {
      const isMouse = event.pointerType === 'mouse'

      if (isMouse && links && !isPinnedRef.current) {
        later(-1, 150)
      }
    }

    function onTopClick(event: ReactMouseEvent<HTMLButtonElement>): void {
      const isKeyboard = event.detail === 0

      stop()

      if (isOn && isPinnedRef.current) {
        close()

        return
      }

      isPinnedRef.current = true

      if (isKeyboard && isOn) {
        focusPanel()

        return
      }

      wantsFocusRef.current = isKeyboard
      setOpenIndex(index)
    }

    function renderTop(): ReactElement {
      if (links) {
        return h('button', {
          'aria-controls': isOn ? panelId : undefined,
          'aria-expanded': isOn,
          className: 'gds-navmenu-top',
          'data-top': index,
          type: 'button',
          onClick: onTopClick
        },
          item.label,
          h(Icon, { name: 'caret' })
        )
      }

      return h('a', {
        'aria-current': item.active ? 'page' : undefined,
        className: 'gds-navmenu-top',
        'data-top': index,
        href: item.href,
        onClick: item.onClick
      },
        item.label
      )
    }

    return h('li', {
      key: index,
      className: 'gds-navmenu-item',
      onPointerEnter,
      onPointerLeave
    },
      renderTop(),
      isOn && links && h('div', {
        className: cx('gds-pop gds-navmenu-panel', item.align === 'end' && 'is-end'),
        'data-cols': columns,
        id: panelId,
        style: panelStyle
      },
        h('ul', { className: 'gds-navmenu-links' },
          links.map(renderNavigationLink)
        )
      )
    )
  }

  return h('nav', {
    ref: rootRef,
    'aria-label': label || t('navigationMenu.label'),
    className: cx('gds-navmenu', className),
    onBlur,
    onKeyDown
  },
    h('ul', { className: 'gds-navmenu-list' },
      items.map(renderItem)
    )
  )
}

export { NavigationMenu }
