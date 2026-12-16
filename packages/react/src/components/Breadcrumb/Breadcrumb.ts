import { cx } from '../../../../core/src/utils'
import { useT } from '../../shared/i18n'
import { h } from '../../shared/react'
import type { ReactElement, ReactNode } from 'react'

export interface BreadcrumbItem {
  href?: string
  label: ReactNode
  onClick?: () => void
}

export interface BreadcrumbProps {
  className?: string
  items: BreadcrumbItem[]
  label?: string
}

function renderBreadcrumbLink(
  item: BreadcrumbItem,
  isLast: boolean
): ReactElement {
  if (isLast) {
    return h('span', { 'aria-current': 'page' },
      item.label
    )
  }

  return h('a', {
    className: 'gds-crumb-link',
    href: item.href,
    onClick: item.onClick
  },
    item.label
  )
}

function Breadcrumb(props: BreadcrumbProps): ReactElement {
  const {
    className,
    items: itemsProp,
    label
  } = props
  const items = itemsProp || []
  const t = useT()

  return h('nav', {
    'aria-label': label || t('breadcrumb.label'),
    className: cx('gds-crumbs', className)
  },
    h('ol', null,
      items.map((item, index) => {
        const isLast = index === items.length - 1

        return h('li', { key: index },
          renderBreadcrumbLink(item, isLast),
          !isLast && h('span', {
            'aria-hidden': true,
            className: 'gds-crumb-sep'
          },
            '/'
          )
        )
      })
    )
  )
}

export { Breadcrumb }
