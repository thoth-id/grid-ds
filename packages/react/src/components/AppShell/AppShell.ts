import { cx } from '../../../../core/src/utils'
import { Breadcrumb } from '../Breadcrumb/Breadcrumb'
import type { BreadcrumbProps } from '../Breadcrumb/Breadcrumb'
import { IconButton } from '../IconButton/IconButton'
import { Sheet } from '../Sheet/Sheet'
import { Sidebar } from '../Sidebar/Sidebar'
import type { SidebarProps } from '../Sidebar/Sidebar'
import { useT } from '../../shared/i18n'
import { createPart, findPart, warnLooseParts } from '../../shared/parts'
import { h, useState } from '../../shared/react'
import type { ReactElement, ReactNode } from 'react'

export interface AppShellProps {
  breadcrumb?: BreadcrumbProps['items']
  /**
   * `AppShell.Header` and `AppShell.Footer` fill the sidebar, `AppShell.Search` and `AppShell.Actions`
   * fill the top bar, and `AppShell.Content` is the page.
   */
  children?: ReactNode
  className?: string
  height?: number | string
  label?: string
  menuTitle?: string
  sections: SidebarProps['sections']
}

export interface AppShellPartProps {
  children?: ReactNode
}

export interface AppShellContentProps {
  children?: ReactNode
  className?: string
}

export interface AppShellComponent {
  (props: AppShellProps): ReactElement
  Actions: (props: AppShellPartProps) => ReactElement
  Content: (props: AppShellContentProps) => ReactElement
  Footer: (props: AppShellPartProps) => ReactElement
  Header: (props: AppShellPartProps) => ReactElement
  Search: (props: AppShellPartProps) => ReactElement
}

const AppShellHeader = createPart('AppShellHeader')
const AppShellFooter = createPart('AppShellFooter')
const AppShellSearch = createPart('AppShellSearch')
const AppShellActions = createPart('AppShellActions')

function AppShellContent(props: AppShellContentProps): ReactElement {
  const {
    children,
    className
  } = props

  return h('main', { className: cx('gds-shell-content gds-scroll', className) }, children)
}

function AppShell(props: AppShellProps): ReactElement {
  const {
    breadcrumb,
    children,
    className,
    height,
    label,
    menuTitle,
    sections
  } = props
  const t = useT()
  const [isOpen, setOpen] = useState(false)
  const header = findPart(children, AppShellHeader)
  const footer = findPart(children, AppShellFooter)
  const search = findPart(children, AppShellSearch)
  const actions = findPart(children, AppShellActions)
  const parts = [AppShellHeader, AppShellFooter, AppShellSearch, AppShellActions, AppShellContent]

  warnLooseParts('AppShell', children, parts, parts)

  const nav: SidebarProps = {
    label,
    sections: sections || []
  }

  function renderSidebar(): ReactElement {
    return h(Sidebar, nav,
      header && h(Sidebar.Header, null, header.props.children),
      footer && h(Sidebar.Footer, null, footer.props.children)
    )
  }

  function onOpenMenu(): void {
    setOpen(true)
  }

  function onCloseMenu(): void {
    setOpen(false)
  }

  return h('div', {
    className: cx('gds-shell', className),
    style: height ? { height } : undefined
  },
    h('div', { className: 'gds-shell-side' }, renderSidebar()),
    h(Sheet, {
      open: isOpen,
      side: 'left',
      onClose: onCloseMenu
    },
      h(Sheet.Header, null,
        h(Sheet.Title, null, menuTitle || t('appShell.menu'))
      ),
      h(Sheet.Content, null,
        h('div', { className: 'gds-shell-nav' }, renderSidebar())
      )
    ),
    h('div', { className: 'gds-shell-main' },
      h('div', { className: 'gds-shell-bar' },
        h(IconButton, {
          'aria-haspopup': 'dialog',
          'aria-label': t('appShell.openMenu'),
          className: 'gds-shell-menu',
          icon: 'menu',
          variant: 'ghost',
          onClick: onOpenMenu
        }),
        breadcrumb && h(Breadcrumb, {
          className: 'gds-shell-crumbs',
          items: breadcrumb
        }),
        h('div', { className: 'gds-shell-search' }, search?.props.children),
        actions && h('div', { className: 'gds-shell-actions' }, actions.props.children)
      ),
      findPart(children, AppShellContent)
    )
  )
}

const AppShellExport: AppShellComponent = Object.assign(AppShell, {
  Actions: AppShellActions,
  Content: AppShellContent,
  Footer: AppShellFooter,
  Header: AppShellHeader,
  Search: AppShellSearch
})

export {
  AppShellExport as AppShell,
  AppShellActions,
  AppShellContent,
  AppShellFooter,
  AppShellHeader,
  AppShellSearch
}
