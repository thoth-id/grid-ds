import { cx } from '../../../../web/src/utils'
import { useT } from '../../shared/i18n'
import { Icon, renderIcon } from '../../shared/icon'
import type { IconSource } from '../../shared/icon'
import { LinkCtx, renderLink } from '../../shared/link'
import type { GridLinkComponent } from '../../shared/link'
import { renderShortcut } from '../../shared/menu'
import { findPart, warnLooseParts } from '../../shared/parts'
import { useControlled, useIsoLayoutEffect } from '../../shared/hooks'
import { React, h, useRef } from '../../shared/react'
import { Tooltip } from '../Tooltip/Tooltip'
import type { MouseEvent as ReactMouseEvent, ReactElement, ReactNode } from 'react'

export interface SidebarItem {
  active?: boolean
  badge?: ReactNode
  href?: string
  icon?: IconSource
  label: ReactNode
  shortcut?: string
  onClick?: (event: ReactMouseEvent<HTMLElement>) => void
}

export interface SidebarSection {
  items: SidebarItem[]
  label?: string
}

export interface SidebarProps {
  /** `Sidebar.Header` above the sections and `Sidebar.Footer` below them. */
  children?: ReactNode
  className?: string
  /** Icon-only rail, controlled. Item names stay announced and show as tooltips. */
  collapsed?: boolean
  defaultCollapsed?: boolean
  label?: string
  sections: SidebarSection[]
  /** Draws the button that collapses and expands the sidebar */
  showCollapseToggle?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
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

interface SidebarRender {
  isCollapsed: boolean
  link: GridLinkComponent | null
}

function renderSidebarLead(item: SidebarItem, isCollapsed: boolean): ReactNode {
  if (item.icon || !isCollapsed) {
    return renderIcon(item.icon)
  }

  const initial = typeof item.label === 'string' ? item.label.charAt(0) : '\u00b7'

  return h('span', {
    'aria-hidden': true,
    className: 'gds-side-initial'
  },
    initial
  )
}

function renderSidebarBadge(badge: ReactNode, isCollapsed: boolean): ReactNode {
  const isCount = typeof badge === 'string' || typeof badge === 'number'

  if (!isCollapsed || isCount) {
    return h('span', { className: 'gds-side-badge' }, badge)
  }

  // A node does not fit the rail: a dot shows there is one, the tooltip and screen readers get it.
  return [
    h('span', {
      key: 'd',
      'aria-hidden': true,
      className: 'gds-side-dot'
    }),
    h('span', { key: 'b', className: 'gds-sr' }, badge)
  ]
}

function renderSidebarItem(item: SidebarItem, index: number, render: SidebarRender): ReactElement {
  const {
    isCollapsed,
    link
  } = render
  const hasBadge = item.badge !== undefined && item.badge !== null
  const props = {
    'aria-current': item.active ? 'page' as const : undefined,
    className: 'gds-side-item',
    onClick: item.onClick
  }
  const content = [
    renderSidebarLead(item, isCollapsed),
    h('span', { className: isCollapsed ? 'gds-sr' : 'gds-menu-text' },
      item.label
    ),
    hasBadge && renderSidebarBadge(item.badge, isCollapsed),
    !isCollapsed && item.shortcut && renderShortcut(item.shortcut, 'gds-side-kbd')
  ]
  const control = item.href
    ? renderLink(link, { ...props, href: item.href }, ...content)
    : h('button', { ...props, type: 'button' }, ...content)

  if (!isCollapsed) {
    return h('li', { key: index }, control)
  }

  const tip = h(React.Fragment, null,
    item.label,
    hasBadge && h('span', { className: 'gds-side-tip-badge' }, item.badge)
  )

  return h('li', { key: index },
    h(Tooltip, { content: tip, side: 'right', children: control })
  )
}

function renderSidebarSection(
  section: SidebarSection,
  index: number,
  render: SidebarRender
): ReactElement {
  return h('div', {
    key: index,
    className: 'gds-sidebar-section'
  },
    section.label && h('div', { className: render.isCollapsed ? 'gds-sr' : 'gds-menu-label' },
      section.label
    ),
    h('ul', null,
      section.items.map((item, position) => renderSidebarItem(item, position, render))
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
    collapsed,
    defaultCollapsed,
    label,
    sections: sectionsProp,
    showCollapseToggle,
    onCollapsedChange
  } = props
  const sections = sectionsProp || []
  const t = useT()
  const link = React.useContext(LinkCtx)
  const [isCollapsed, setCollapsed] = useControlled(collapsed, Boolean(defaultCollapsed))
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

  function renderToggle(): ReactElement {
    const text = isCollapsed ? t('sidebar.expand') : t('sidebar.collapse')

    function onToggle(): void {
      setCollapsed(!isCollapsed)
      onCollapsedChange?.(!isCollapsed)
    }

    const button = h('button', {
      className: 'gds-side-item',
      type: 'button',
      onClick: onToggle
    },
      h(Icon, { name: isCollapsed ? 'left_panel_open' : 'left_panel_close' }),
      h('span', { className: isCollapsed ? 'gds-sr' : 'gds-menu-text' }, text)
    )

    // The same tree in both states, so the button keeps the focus.
    return h('div', { className: 'gds-sidebar-toggle' },
      h(Tooltip, {
        content: text,
        open: isCollapsed ? undefined : false,
        side: 'right',
        children: button
      })
    )
  }

  return h('nav', {
    'aria-label': label || t('sidebar.label'),
    className: cx('gds-sidebar', isCollapsed && 'is-collapsed', className)
  },
    findPart(children, SidebarHeader),
    h('div', { ref: bodyRef, className: 'gds-sidebar-body gds-scroll' },
      sections.map((section, index) => renderSidebarSection(section, index, { isCollapsed, link }))
    ),
    showCollapseToggle && renderToggle(),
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
