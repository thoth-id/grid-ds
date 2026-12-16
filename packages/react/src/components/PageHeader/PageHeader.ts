import { cx } from '../../../../core/src/utils'
import { Breadcrumb } from '../Breadcrumb/Breadcrumb'
import type { BreadcrumbProps } from '../Breadcrumb/Breadcrumb'
import { Tabs } from '../Tabs/Tabs'
import type { TabsProps } from '../Tabs/Tabs'
import { splitParts } from '../../shared/parts'
import { h } from '../../shared/react'
import type { ReactElement, ReactNode } from 'react'

export interface PageHeaderProps {
  breadcrumb?: BreadcrumbProps['items']
  /** `PageHeader.Title`, `PageHeader.Description` and `PageHeader.Actions`. The actions sit at the end of the row. */
  children?: ReactNode
  className?: string
  tabs?: TabsProps
}

export interface PageHeaderPartProps {
  children?: ReactNode
}

export interface PageHeaderComponent {
  (props: PageHeaderProps): ReactElement
  Actions: (props: PageHeaderPartProps) => ReactElement
  Description: (props: PageHeaderPartProps) => ReactElement
  Title: (props: PageHeaderPartProps) => ReactElement
}

function PageHeaderTitle(props: PageHeaderPartProps): ReactElement {
  const {
    children
  } = props

  return h('h1', { className: 'gds-h1' }, children)
}

function PageHeaderDescription(props: PageHeaderPartProps): ReactElement {
  const {
    children
  } = props

  return h('p', { className: 'gds-text gds-muted' }, children)
}

function PageHeaderActions(props: PageHeaderPartProps): ReactElement {
  const {
    children
  } = props

  return h('div', { className: 'gds-pageheader-actions' }, children)
}

function PageHeader(props: PageHeaderProps): ReactElement {
  const {
    breadcrumb,
    children,
    className,
    tabs
  } = props
  const { parts: actions, rest } = splitParts(children, PageHeaderActions)

  return h('header', { className: cx('gds-pageheader', className) },
    breadcrumb && h(Breadcrumb, {
      className: 'gds-pageheader-crumbs',
      items: breadcrumb
    }),
    h('div', { className: 'gds-pageheader-row' },
      h('div', { className: 'gds-pageheader-text' }, rest),
      actions
    ),
    tabs && h(Tabs, {
      ...tabs,
      className: 'gds-pageheader-tabs'
    })
  )
}

const PageHeaderExport: PageHeaderComponent = Object.assign(PageHeader, {
  Actions: PageHeaderActions,
  Description: PageHeaderDescription,
  Title: PageHeaderTitle
})

export {
  PageHeaderExport as PageHeader,
  PageHeaderActions,
  PageHeaderDescription,
  PageHeaderTitle
}
