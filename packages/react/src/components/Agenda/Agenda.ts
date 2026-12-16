import {
  addDays,
  sameDay,
  schedCmp,
  schedDate,
  schedDay,
  schedNorm,
  schedRange,
  schedStatus,
  toISO
} from '../../../../core/src/dates'
import type { SchedItem } from '../../../../core/src/dates'
import { cx } from '../../../../core/src/utils'
import { Badge } from '../Badge/Badge'
import { Button } from '../Button/Button'
import type { ScheduleDate, ScheduleEvent, ScheduleResource } from '../WeekView/WeekView'
import { useSchedNow } from '../../shared/dates'
import { useLocale, useT } from '../../shared/i18n'
import { h, useState } from '../../shared/react'
import type { ButtonHTMLAttributes, ReactElement } from 'react'

export interface AgendaProps {
  className?: string
  /** Only list events from this day on. */
  date?: ScheduleDate
  /** With date, only list this many days. */
  days?: number
  events?: ScheduleEvent[]
  label?: string
  locale?: string
  now?: ScheduleDate
  /** Events shown first and added by each "Load more". Default 8. */
  pageSize?: number
  /** Names for resourceId. */
  resources?: ScheduleResource[]
  onLoadMore?: () => void
  onSelect?: (event: ScheduleEvent) => void
}

interface AgendaGroup {
  day: Date
  items: SchedItem<ScheduleEvent>[]
}

function compareAgendaItems(
  first: SchedItem<ScheduleEvent>,
  second: SchedItem<ScheduleEvent>
): number {
  const diff = schedDay(first.s).getTime() - schedDay(second.s).getTime()

  return diff || schedCmp(first, second)
}

function isAgendaItemShown(
  item: SchedItem<ScheduleEvent>,
  from: Date | null,
  to: Date | null
): boolean {
  if (!from) {
    return true
  }

  const day = schedDay(item.s)
  const isAfterStart = day >= from
  const isBeforeEnd = !to || day < to

  return isAfterStart && isBeforeEnd
}

function getAgendaNames(resources: ScheduleResource[]): Record<string, string> {
  const names: Record<string, string> = {}

  for (const resource of resources) {
    names[resource.id] = resource.name
  }

  return names
}

function groupAgendaItems(items: SchedItem<ScheduleEvent>[]): AgendaGroup[] {
  const groups: AgendaGroup[] = []

  for (const item of items) {
    const day = schedDay(item.s)
    const last: AgendaGroup | undefined = groups[groups.length - 1]

    const isSameDay = last?.day.getTime() === day.getTime()

    if (last && isSameDay) {
      last.items.push(item)
    } else {
      groups.push({
        day,
        items: [item]
      })
    }
  }

  return groups
}

function Agenda(props: AgendaProps): ReactElement {
  const {
    className,
    date: dateProp,
    days,
    events,
    label,
    locale: localeProp,
    now: nowProp,
    pageSize,
    resources: resourcesProp,
    onLoadMore,
    onSelect
  } = props
  const resources = resourcesProp || []
  const t = useT()
  const locale = useLocale(localeProp)
  const now = useSchedNow(nowProp)
  const step = pageSize || 8
  const [limit, setLimit] = useState(step)
  const timeFormat = new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit'
  })
  const dayFormat = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    weekday: 'short'
  })
  const date = schedDate(dateProp)
  const from = date ? schedDay(date) : null
  let to: Date | null = null

  if (from && days) {
    to = addDays(from, days)
  }

  const names = getAgendaNames(resources)
  const items = schedNorm(events)
    .filter((item) => isAgendaItemShown(item, from, to))
    .sort(compareAgendaItems)
  const shown = items.slice(0, limit)
  const groups = groupAgendaItems(shown)
  const rowTag = onSelect ? 'button' : 'div'

  function onLoadMoreClick(): void {
    setLimit(limit + step)
    onLoadMore?.()
  }

  function renderItem(item: SchedItem<ScheduleEvent>): ReactElement {
    const event = item.ev
    const tone = event.tone || 'neutral'
    const resourceName = names[String(item.rid)]
    const subtitle = [event.location, resourceName]
      .filter(Boolean)
      .join(', ')
    const status = schedStatus(t, event, true)
    const rowProps: ButtonHTMLAttributes<HTMLButtonElement> = {}
    let time = t('schedule.allDay', 'All day')

    if (!item.allDay) {
      time = schedRange(timeFormat, item)
    }

    function onClick(): void {
      onSelect?.(event)
    }

    if (onSelect) {
      rowProps.onClick = onClick
      rowProps.type = 'button'
    }

    return h('li', { key: item.id },
      h(rowTag, {
        ...rowProps,
        className: 'gds-agenda-row'
      },
        h('span', { className: 'gds-agenda-time' }, time),
        h('span', { className: 'gds-agenda-main' },
          h('span', {
            className: cx('gds-agenda-title', tone === 'danger' && 'is-cancelled')
          }, event.title),
          subtitle && h('span', { className: 'gds-agenda-sub' }, subtitle)
        ),
        h(Badge, { tone }, status)
      )
    )
  }

  function renderGroup(group: AgendaGroup): ReactElement {
    const key = toISO(group.day)
    const isToday = sameDay(group.day, now)
    const heading = dayFormat.format(group.day)

    return h('div', {
      key,
      className: 'gds-agenda-day'
    },
      h('h3', {
        'aria-current': isToday ? 'date' : undefined,
        className: 'gds-agenda-head'
      },
        heading
      ),
      h('ul', { className: 'gds-agenda-list' }, group.items.map(renderItem))
    )
  }

  return h('section', {
    'aria-label': label || t('schedule.agendaLabel', 'Agenda'),
    className: cx('gds-agenda', className)
  },
    groups.map(renderGroup),
    !items.length && h('div', { className: 'gds-agenda-empty' }, t('schedule.empty', 'No events')),
    items.length > shown.length && h('div', { className: 'gds-agenda-foot' },
      h(Button, { onClick: onLoadMoreClick }, t('schedule.loadMore', 'Load more'))
    )
  )
}

export { Agenda }
