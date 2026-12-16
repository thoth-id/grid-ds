import { cx } from '../../../../core/src/utils'
import type { RowId } from '../Table/Table'
import { h } from '../../shared/react'
import type { ReactElement, ReactNode } from 'react'

export interface ListItem {
  description?: ReactNode
  href?: string
  id?: RowId
  leading?: ReactNode
  title: ReactNode
  trailing?: ReactNode
  onClick?: () => void
}

export interface ListProps {
  className?: string
  items: ListItem[]
  label?: string
}

function renderListItem(item: ListItem, index: number): ReactElement {
  const {
    description,
    href,
    id,
    leading,
    title,
    trailing,
    onClick
  } = item
  const inner = [
    leading && h('span', {
      key: 'l',
      className: 'gds-li-lead'
    },
      leading
    ),
    h('span', {
      key: 't',
      className: 'gds-li-text'
    },
      h('span', { className: 'gds-li-title' }, title),
      description && h('span', { className: 'gds-li-desc' }, description)
    ),
    trailing && h('span', {
      key: 'r',
      className: 'gds-li-trail'
    },
      trailing
    )
  ]
  const key = id ?? index

  if (onClick || href) {
    const tag = href ? 'a' : 'button'
    const type = href ? undefined : 'button'

    return h('li', { key },
      h(tag, {
        className: 'gds-li gds-li--action',
        href,
        type,
        onClick
      },
        inner
      )
    )
  }

  return h('li', { key },
    h('div', { className: 'gds-li' }, inner)
  )
}

function List(props: ListProps): ReactElement {
  const {
    className,
    items: itemsProp,
    label
  } = props
  const items = itemsProp || []

  return h('ul', {
    'aria-label': label,
    className: cx('gds-listview', className)
  },
    items.map(renderListItem)
  )
}

export { List }
