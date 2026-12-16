import { cx } from '../../../../core/src/utils'
import type { IconName } from '../../../../core/src/icons'
import { Button } from '../Button/Button'
import type { RowId } from '../Table/Table'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { h, useState } from '../../shared/react'
import type { ReactElement, ReactNode } from 'react'

export type TimelineStatus =
  | 'current'
  | 'danger'
  | 'success'
  | 'warning'

export interface TimelineItem {
  dateTime?: string
  description?: ReactNode
  icon?: IconName
  id?: RowId
  status?: TimelineStatus
  time?: string
  title: ReactNode
}

export interface TimelineProps {
  className?: string
  compact?: boolean
  items: TimelineItem[]
  label?: string
  maxItems?: number
}

function Timeline(props: TimelineProps): ReactElement {
  const {
    className,
    compact,
    items: itemsProp,
    label,
    maxItems
  } = props
  const items = itemsProp || []
  const t = useT()
  const [isExpanded, setIsExpanded] = useState(false)
  const isOverMax = maxItems && items.length > maxItems
  const isCut = isOverMax && !isExpanded
  const statusLabel: Record<TimelineStatus, string> = {
    current: t('extras.timeline.status.current', 'Current'),
    danger: t('extras.timeline.status.danger', 'Failed'),
    success: t('extras.timeline.status.success', 'Completed'),
    warning: t('extras.timeline.status.warning', 'Needs attention')
  }
  let shown = items

  if (isCut) {
    shown = items.slice(0, maxItems)
  }

  function onToggle(): void {
    setIsExpanded(!isExpanded)
  }

  function renderItem(item: TimelineItem, index: number): ReactElement {
    const {
      status
    } = item

    return h('li', {
      key: item.id ?? index,
      className: cx('gds-tl-item', status && 'is-' + status)
    },
      h('span', {
        'aria-hidden': true,
        className: 'gds-tl-mark'
      },
        item.icon && h(Icon, {
          name: item.icon,
          size: 12
        })
      ),
      h('div', { className: 'gds-tl-body' },
        h('div', { className: 'gds-tl-head' },
          h('strong', { className: 'gds-tl-title' }, item.title),
          status && statusLabel[status] && h('span', { className: 'gds-sr' }, ' (' + statusLabel[status] + ')'),
          item.time && h('time', {
            className: 'gds-tl-time',
            dateTime: item.dateTime
          },
            item.time
          )
        ),
        item.description && h('div', { className: 'gds-tl-desc' }, item.description)
      )
    )
  }

  return h('div', { className: cx('gds-tl', compact && 'is-compact', className) },
    h('ol', {
      'aria-label': label,
      className: 'gds-tl-list'
    },
      shown.map(renderItem)
    ),
    isOverMax && h(Button, {
      'aria-expanded': isExpanded,
      className: 'gds-tl-more',
      size: 'sm',
      variant: 'ghost',
      onClick: onToggle
    },
      isExpanded ? t('extras.timeline.showLess', 'Show less') : t('extras.timeline.showMore', 'Show more')
    )
  )
}

export { Timeline }
