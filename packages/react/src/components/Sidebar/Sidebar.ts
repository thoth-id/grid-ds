import type { IconName } from '../../../../core/src/icons'
import { cx } from '../../../../core/src/utils'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { h } from '../../shared/react'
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
  className?: string
  footer?: ReactNode
  header?: ReactNode
  label?: string
  sections: SidebarSection[]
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
      item.shortcut && h('kbd', { className: 'gds-kbd gds-side-kbd' },
        item.shortcut
      )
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

function Sidebar(props: SidebarProps): ReactElement {
  const {
    className,
    footer,
    header,
    label,
    sections: sectionsProp
  } = props
  const sections = sectionsProp || []
  const t = useT()

  return h('nav', {
    'aria-label': label || t('sidebar.label'),
    className: cx('gds-sidebar', className)
  },
    header && h('div', { className: 'gds-sidebar-head' },
      header
    ),
    h('div', { className: 'gds-sidebar-body gds-scroll' },
      sections.map(renderSidebarSection)
    ),
    footer && h('div', { className: 'gds-sidebar-foot' },
      footer
    )
  )
}

export { Sidebar }
