import { cx } from '../../../../core/src/utils'
import { h } from '../../shared/react'
import type { ReactElement, ReactNode } from 'react'

export interface DataListItem {
  label: ReactNode
  value: ReactNode
}

export interface DataListProps {
  className?: string
  items: DataListItem[]
}

function renderDataListItem(item: DataListItem, index: number): ReactElement {
  const {
    label,
    value
  } = item

  return h('div', {
    key: index,
    className: 'gds-datalist-row'
  },
    h('dt', null, label),
    h('dd', null, value)
  )
}

function DataList(props: DataListProps): ReactElement {
  const {
    className,
    items: itemsProp
  } = props
  const items = itemsProp || []

  return h('dl', { className: cx('gds-datalist', className) }, items.map(renderDataListItem))
}

export { DataList }
