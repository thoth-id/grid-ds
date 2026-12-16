import { cx } from '../../../../core/src/utils'
import { Breadcrumb } from '../Breadcrumb/Breadcrumb'
import type { BreadcrumbProps } from '../Breadcrumb/Breadcrumb'
import { IconButton } from '../IconButton/IconButton'
import { Sheet } from '../Sheet/Sheet'
import { Sidebar } from '../Sidebar/Sidebar'
import type { SidebarProps } from '../Sidebar/Sidebar'
import { useT } from '../../shared/i18n'
import { h, useState } from '../../shared/react'
import type { ReactElement, ReactNode } from 'react'

export interface AppShellProps {
  actions?: ReactNode
  breadcrumb?: BreadcrumbProps['items']
  children?: ReactNode
  className?: string
  footer?: ReactNode
  header?: ReactNode
  height?: number | string
  label?: string
  menuTitle?: string
  search?: ReactNode
  sections: SidebarProps['sections']
}

function AppShell(props: AppShellProps): ReactElement {
  const {
    actions,
    breadcrumb,
    children,
    className,
    footer,
    header,
    height,
    label,
    menuTitle,
    search,
    sections
  } = props
  const t = useT()
  const [isOpen, setOpen] = useState(false)
  const nav: SidebarProps = {
    footer,
    header,
    label,
    sections: sections || []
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
    h('div', { className: 'gds-shell-side' }, h(Sidebar, nav)),
    h(Sheet, {
      children: h('div', { className: 'gds-shell-nav' }, h(Sidebar, nav)),
      open: isOpen,
      side: 'left',
      title: menuTitle || t('appShell.menu'),
      onClose: onCloseMenu
    }),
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
        h('div', { className: 'gds-shell-search' }, search),
        actions && h('div', { className: 'gds-shell-actions' }, actions)
      ),
      h('main', { className: 'gds-shell-content gds-scroll' }, children)
    )
  )
}

export { AppShell }
