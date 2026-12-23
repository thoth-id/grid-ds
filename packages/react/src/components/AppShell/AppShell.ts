import { cx } from '../../../../web/src/utils'
import { Breadcrumb } from '../Breadcrumb/Breadcrumb'
import type { BreadcrumbProps } from '../Breadcrumb/Breadcrumb'
import { Dialog } from '../Dialog/Dialog'
import { IconButton } from '../IconButton/IconButton'
import { Sidebar } from '../Sidebar/Sidebar'
import type { SidebarProps } from '../Sidebar/Sidebar'
import { useControlled, useIsoLayoutEffect, useMediaQuery } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { LinkCtx, isModifiedClick } from '../../shared/link'
import { createPart, findPart, warnLooseParts } from '../../shared/parts'
import { React, h, useId, useState } from '../../shared/react'
import type { MouseEvent as ReactMouseEvent, ReactElement, ReactNode } from 'react'

export interface AppShellProps {
  /**
   * Width in px under which `AppShell.Aside` stacks under the content, and both scroll together
   * in one column. Default 1200.
   */
  asideBreakpoint?: number
  /**
   * Width in px under which the shell is in phone mode. Default 800. With an `AppShell.TabBar` the
   * sidebar and the menu button are hidden and the tab bar sits at the bottom. Without it,
   * the sidebar moves into a left `Dialog` opened by a menu button.
   */
  breakpoint?: number
  breadcrumb?: BreadcrumbProps['items']
  /**
   * `AppShell.Header` and `AppShell.Footer` fill the sidebar, `AppShell.Search` and `AppShell.Actions`
   * fill the top bar, `AppShell.Content` is the page, `AppShell.Aside` is a column beside it and
   * `AppShell.TabBar` holds the `TabBar` shown in phone mode.
   */
  children?: ReactNode
  className?: string
  /** The sidebar as an icon-only rail, controlled. The sidebar of the phone menu is never collapsed. */
  collapsed?: boolean
  defaultCollapsed?: boolean
  height?: number | string
  label?: string
  menuTitle?: string
  sections: SidebarProps['sections']
  /** Draws the button that collapses and expands the sidebar */
  showCollapseToggle?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
}

export interface AppShellPartProps {
  children?: ReactNode
}

export interface AppShellContentProps {
  children?: ReactNode
  className?: string
}

export interface AppShellAsideProps {
  children?: ReactNode
  className?: string
  /** Name of the side panel landmark. Default "Side panel". */
  label?: string
}

export interface AppShellComponent {
  (props: AppShellProps): ReactElement
  Actions: (props: AppShellPartProps) => ReactElement
  Aside: (props: AppShellAsideProps) => ReactElement
  Content: (props: AppShellContentProps) => ReactElement
  Footer: (props: AppShellPartProps) => ReactElement
  Header: (props: AppShellPartProps) => ReactElement
  Search: (props: AppShellPartProps) => ReactElement
  /**
   * The app's own `TabBar`, with its items, `value` and `onValueChange`. The shell lays it out at the
   * bottom as a row, so do not set `fixed` on it.
   */
  TabBar: (props: AppShellPartProps) => ReactElement
}

const AppShellHeader = createPart('AppShellHeader')
const AppShellFooter = createPart('AppShellFooter')
const AppShellSearch = createPart('AppShellSearch')
const AppShellActions = createPart('AppShellActions')

const AppShellTabBar = createPart('AppShellTabBar')

// Same values as the media queries in AppShell.css, which lay out the default shell before hydration.
const APP_SHELL_BREAKPOINT = 800

const APP_SHELL_ASIDE_BREAKPOINT = 1200

const MainIdContext = React.createContext<string | undefined>(undefined)

function AppShellAside(props: AppShellAsideProps): ReactElement {
  const {
    children
  } = props

  return h(React.Fragment, null, children)
}

AppShellAside.displayName = 'AppShellAside'

function AppShellContent(props: AppShellContentProps): ReactElement {
  const {
    children,
    className
  } = props
  const id = React.useContext(MainIdContext)

  return h('main', {
    className: cx('gds-shell-content gds-scroll', className),
    id,
    tabIndex: id ? -1 : undefined
  }, children)
}

function AppShell(props: AppShellProps): ReactElement {
  const {
    asideBreakpoint = APP_SHELL_ASIDE_BREAKPOINT,
    breadcrumb,
    breakpoint = APP_SHELL_BREAKPOINT,
    children,
    className,
    collapsed,
    defaultCollapsed,
    height,
    label,
    menuTitle,
    sections,
    showCollapseToggle,
    onCollapsedChange
  } = props
  const t = useT()
  const mainId = useId()
  const link = React.useContext(LinkCtx)
  const [isCollapsed, setCollapsed] = useControlled(collapsed, Boolean(defaultCollapsed))
  const [isOpen, setOpen] = useState(false)
  const isNarrow = useMediaQuery(`(max-width: ${breakpoint}px)`)
  const isStacked = useMediaQuery(`(max-width: ${asideBreakpoint}px)`)
  const header = findPart(children, AppShellHeader)
  const footer = findPart(children, AppShellFooter)
  const search = findPart(children, AppShellSearch)
  const actions = findPart(children, AppShellActions)
  const aside = findPart(children, AppShellAside)
  const tabBar = findPart(children, AppShellTabBar)
  const content = findPart(children, AppShellContent)
  const parts = [
    AppShellHeader,
    AppShellFooter,
    AppShellSearch,
    AppShellActions,
    AppShellContent,
    AppShellAside,
    AppShellTabBar
  ]

  warnLooseParts('AppShell', children, parts, parts)

  const nav: SidebarProps = {
    label,
    sections: sections || []
  }

  function onSidebarCollapsedChange(next: boolean): void {
    setCollapsed(next)
    onCollapsedChange?.(next)
  }

  function renderSidebar(props: SidebarProps): ReactElement {
    return h(Sidebar, props,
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

  // A client router changes the page without a reload, so the phone menu closes itself.
  function onMenuClick(event: ReactMouseEvent<HTMLDivElement>): void {
    const isLink = event.target instanceof Element && Boolean(event.target.closest('a.gds-side-item'))

    if (link && isLink && !isModifiedClick(event)) {
      setOpen(false)
    }
  }

  function onSkip(event: ReactMouseEvent<HTMLAnchorElement>): void {
    event.preventDefault()
    event.currentTarget.ownerDocument.getElementById(mainId)?.focus()
  }

  useIsoLayoutEffect(() => {
    if (!isNarrow) {
      setOpen(false)
    }
  }, [isNarrow])

  return h('div', {
    className: cx(
      'gds-shell',
      breakpoint === APP_SHELL_BREAKPOINT && 'gds-shell--auto',
      asideBreakpoint === APP_SHELL_ASIDE_BREAKPOINT && 'gds-shell--auto-aside',
      isNarrow && 'is-narrow',
      aside && isStacked && 'is-stacked',
      aside && 'has-aside',
      tabBar && 'has-tabs',
      className
    ),
    style: height ? { height } : undefined
  },
    content && h('a', {
      className: 'gds-shell-skip',
      href: '#' + mainId,
      onClick: onSkip
    }, t('appShell.skip')),
    h('div', { className: 'gds-shell-side' },
      renderSidebar({
        ...nav,
        collapsed: isCollapsed,
        showCollapseToggle,
        onCollapsedChange: onSidebarCollapsedChange
      })
    ),
    h(Dialog, {
      open: isOpen,
      side: 'left',
      onClose: onCloseMenu
    },
      h(Dialog.Header, null,
        h(Dialog.Title, null, menuTitle || t('appShell.menu'))
      ),
      h(Dialog.Content, null,
        h('div', { className: 'gds-shell-nav', onClick: onMenuClick }, renderSidebar(nav))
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
        search && h('div', { className: 'gds-shell-search' }, search.props.children),
        actions && h('div', { className: 'gds-shell-actions' }, actions.props.children)
      ),
      h('div', { className: 'gds-shell-body' },
        h(MainIdContext.Provider, { value: mainId }, content),
        aside && h('aside', {
          'aria-label': aside.props.label || t('appShell.aside'),
          className: cx('gds-shell-aside gds-scroll', aside.props.className)
        }, aside.props.children)
      ),
      tabBar && h('div', { className: 'gds-shell-tabs' }, tabBar.props.children)
    )
  )
}

const AppShellExport: AppShellComponent = Object.assign(AppShell, {
  Actions: AppShellActions,
  Aside: AppShellAside,
  Content: AppShellContent,
  Footer: AppShellFooter,
  Header: AppShellHeader,
  Search: AppShellSearch,
  TabBar: AppShellTabBar
})

export {
  AppShellExport as AppShell,
  AppShellActions,
  AppShellAside,
  AppShellContent,
  AppShellFooter,
  AppShellHeader,
  AppShellSearch,
  AppShellTabBar
}
