import { cx } from '../../../../core/src/utils'
import { Breadcrumb } from '../Breadcrumb/Breadcrumb'
import type { BreadcrumbProps } from '../Breadcrumb/Breadcrumb'
import { Tabs } from '../Tabs/Tabs'
import type { TabsProps } from '../Tabs/Tabs'
import { h } from '../../shared/react'
import type { ReactElement, ReactNode } from 'react'

export interface PageHeaderProps {
  actions?: ReactNode
  breadcrumb?: BreadcrumbProps['items']
  className?: string
  description?: ReactNode
  tabs?: TabsProps
  title: ReactNode
}

function PageHeader(props: PageHeaderProps): ReactElement {
  const {
    actions,
    breadcrumb,
    className,
    description,
    tabs,
    title
  } = props

  return h('header', { className: cx('gds-pageheader', className) },
    breadcrumb && h(Breadcrumb, {
      className: 'gds-pageheader-crumbs',
      items: breadcrumb
    }),
    h('div', { className: 'gds-pageheader-row' },
      h('div', { className: 'gds-pageheader-text' },
        h('h1', { className: 'gds-h1' }, title),
        description && h('p', { className: 'gds-text gds-muted' }, description)
      ),
      actions && h('div', { className: 'gds-pageheader-actions' }, actions)
    ),
    tabs && h(Tabs, {
      ...tabs,
      className: 'gds-pageheader-tabs'
    })
  )
}

export { PageHeader }
