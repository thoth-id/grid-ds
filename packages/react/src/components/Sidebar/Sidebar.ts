import type { IconName } from '../../../../web/src/icons'
import { cx } from '../../../../web/src/utils'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { renderShortcut } from '../../shared/menu'
import { findPart, warnLooseParts } from '../../shared/parts'
import { useIsoLayoutEffect } from '../../shared/hooks'
import { h, useRef } from '../../shared/react'
import type { ReactElement, ReactNode } from 'react'

export interface SidebarItem {
  active?: boolean
  badge?: ReactNode
  href?: string
  icon?: IconName
  label: ReactNode
  shortcut?: string
  onClick?: () => void
}

export interface SidebarSection {
  items: SidebarItem[]
  label?: string
}

export interface SidebarProps {
  /** `Sidebar.Header` above the sections and `Sidebar.Footer` below them. */
  children?: ReactNode
  className?: string
  label?: string
  sections: SidebarSection[]
}

export interface SidebarPartProps {
  children?: ReactNode
}

export interface SidebarComponent {
  (props: SidebarProps): ReactElement
  Footer: (props: SidebarPartProps) => ReactElement
  Header: (props: SidebarPartProps) => ReactElement
}

function SidebarHeader(props: SidebarPartProps): ReactElement {
  const {
    children
  } = props

  return h('div', { className: 'gds-sidebar-head' }, children)
}

function SidebarFooter(props: SidebarPartProps): ReactElement {
  const {
    children
  } = props

  return h('div', { className: 'gds-sidebar-foot' }, children)
}

function renderSidebarItem(item: SidebarItem, index: number): ReactElement {
  const hasBadge = item.badge !== undefined && item.badge !== null
  const tag = item.href ? 'a' : 'button'
  const type = item.href ? undefined : 'button'

  return h('li', { key: index },
    h(tag, {
      'aria-current': item.active ? 'page' : undefined,
      className: 'gds-side-item',
      href: item.href,
      type,
      onClick: item.onClick
    },
      item.icon && h(Icon, { name: item.icon }),
      h('span', { className: 'gds-menu-text' },
        item.label
      ),
      hasBadge && h('span', { className: 'gds-side-badge' },
        item.badge
      ),
      item.shortcut && renderShortcut(item.shortcut, 'gds-side-kbd')
    )
  )
}

function renderSidebarSection(
  section: SidebarSection,
  index: number
): ReactElement {
  return h('div', {
    key: index,
    className: 'gds-sidebar-section'
  },
    section.label && h('div', { className: 'gds-menu-label' },
      section.label
    ),
    h('ul', null,
      section.items.map(renderSidebarItem)
    )
  )
}

// Scrolls the list only as far as needed to show `item`, like VS Code and most docs sites.
function revealSidebarItem(body: HTMLElement, item: HTMLElement): void {
  const area = body.getBoundingClientRect()
  const box = item.getBoundingClientRect()

  if (box.top < area.top) {
    body.scrollTop -= area.top - box.top
  } else if (box.bottom > area.bottom) {
    body.scrollTop += box.bottom - area.bottom
  }
}

function Sidebar(props: SidebarProps): ReactElement {
  const {
    children,
    className,
    label,
    sections: sectionsProp
  } = props
  const sections = sectionsProp || []
  const t = useT()
  const bodyRef = useRef<HTMLDivElement>(null)
  const items = sections.flatMap((section) => section.items)
  const activeIndex = items.findIndex((item) => item.active)

  useIsoLayoutEffect(() => {
    const body = bodyRef.current
    const item = body?.querySelector<HTMLElement>('[aria-current="page"]')

    if (body && item) {
      revealSidebarItem(body, item)
    }
  }, [activeIndex, items.length])

  warnLooseParts('Sidebar', children, [SidebarHeader, SidebarFooter], [SidebarHeader, SidebarFooter])

  return h('nav', {
    'aria-label': label || t('sidebar.label'),
    className: cx('gds-sidebar', className)
  },
    findPart(children, SidebarHeader),
    h('div', { ref: bodyRef, className: 'gds-sidebar-body gds-scroll' },
      sections.map(renderSidebarSection)
    ),
    findPart(children, SidebarFooter)
  )
}

const SidebarExport: SidebarComponent = Object.assign(Sidebar, {
  Footer: SidebarFooter,
  Header: SidebarHeader
})

export {
  SidebarExport as Sidebar,
  SidebarFooter,
  SidebarHeader
}
