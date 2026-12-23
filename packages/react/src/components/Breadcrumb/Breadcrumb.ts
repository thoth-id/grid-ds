import { cx } from '../../../../web/src/utils'
import { useT } from '../../shared/i18n'
import { renderIcon } from '../../shared/icon'
import type { IconSource } from '../../shared/icon'
import { LinkCtx, renderLink } from '../../shared/link'
import type { GridLinkComponent } from '../../shared/link'
import { React, h } from '../../shared/react'
import type { MouseEvent as ReactMouseEvent, ReactElement, ReactNode } from 'react'

export interface BreadcrumbItem {
  href?: string
  icon?: IconSource
  label: ReactNode
  onClick?: (event: ReactMouseEvent<HTMLElement>) => void
}

export interface BreadcrumbProps {
  className?: string
  items: BreadcrumbItem[]
  label?: string
}

function renderBreadcrumbLink(
  item: BreadcrumbItem,
  isLast: boolean,
  link: GridLinkComponent | null
): ReactElement {
  const content = item.icon
    ? [h(React.Fragment, { key: 'i' }, renderIcon(item.icon)), h('span', { key: 'l', className: 'gds-crumb-text' }, item.label)]
    : item.label

  if (isLast) {
    return h('span', {
      'aria-current': 'page',
      className: item.icon ? 'gds-crumb--icon' : undefined
    },
      content
    )
  }

  const props = {
    className: cx('gds-crumb-link', item.icon && 'gds-crumb--icon'),
    onClick: item.onClick
  }

  if (item.href) {
    return renderLink(link, { ...props, href: item.href }, content)
  }

  return h('a', props, content)
}

function Breadcrumb(props: BreadcrumbProps): ReactElement {
  const {
    className,
    items: itemsProp,
    label
  } = props
  const items = itemsProp || []
  const t = useT()
  const link = React.useContext(LinkCtx)

  return h('nav', {
    'aria-label': label || t('breadcrumb.label'),
    className: cx('gds-crumbs', className)
  },
    h('ol', null,
      items.map((item, index) => {
        const isLast = index === items.length - 1

        return h('li', { key: index },
          renderBreadcrumbLink(item, isLast, link),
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
