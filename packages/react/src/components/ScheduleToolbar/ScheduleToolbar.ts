import { addDays, addMonths, schedDate, schedDay, toISO } from '../../../../core/src/dates'
import { cx } from '../../../../core/src/utils'
import { Button } from '../Button/Button'
import { Group } from '../Group/Group'
import { IconButton } from '../IconButton/IconButton'
import { SegmentedControl } from '../SegmentedControl/SegmentedControl'
import type { ScheduleDate, ScheduleWeekStart } from '../WeekView/WeekView'
import { useLocale, useT } from '../../shared/i18n'
import { h } from '../../shared/react'
import type { ReactElement } from 'react'

export type ScheduleViewName =
  | 'day'
  | 'week'
  | 'month'
  | 'agenda'

export interface ScheduleToolbarProps {
  /** Days an agenda page covers, used for the title and prev/next. Default 14. */
  agendaDays?: number
  className?: string
  /** Any day inside the range shown; for agenda, its first day. */
  date?: ScheduleDate
  locale?: string
  /** What Today goes to. Defaults to the clock. */
  now?: ScheduleDate
  view?: ScheduleViewName
  /** Views in the switch. Default all four. */
  views?: ScheduleViewName[]
  weekStart?: ScheduleWeekStart
  /** Called with an ISO date (YYYY-MM-DD). */
  onDateChange?: (date: string) => void
  onViewChange?: (view: ScheduleViewName) => void
}

const SCHEDULE_TOOLBAR_VIEWS: ScheduleViewName[] = ['day', 'week', 'month', 'agenda']

function ScheduleToolbar(props: ScheduleToolbarProps): ReactElement {
  const {
    agendaDays,
    className,
    date: dateProp,
    locale: localeProp,
    now,
    view: viewProp,
    views: viewsProp,
    weekStart: weekStartProp,
    onDateChange,
    onViewChange
  } = props
  const view = viewProp || 'week'
  const views = viewsProp || SCHEDULE_TOOLBAR_VIEWS
  const weekStart = weekStartProp || 0
  const t = useT()
  const locale = useLocale(localeProp)
  const span = agendaDays || 14
  const day = schedDay(schedDate(dateProp) || new Date())
  const labels: Record<ScheduleViewName, string> = {
    agenda: t('schedule.agenda', 'Agenda'),
    day: t('schedule.day', 'Day'),
    month: t('schedule.month', 'Month'),
    week: t('schedule.week', 'Week')
  }
  const range = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })

  function getTitle(): string {
    if (view === 'day') {
      return new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'long',
        weekday: 'long',
        year: 'numeric'
      }).format(day)
    }

    if (view === 'month') {
      return new Intl.DateTimeFormat(locale, {
        month: 'long',
        year: 'numeric'
      }).format(day)
    }

    if (view === 'week') {
      const weekFirst = addDays(day, -((day.getDay() - weekStart + 7) % 7))

      return range.formatRange(weekFirst, addDays(weekFirst, 6))
    }

    return range.formatRange(day, addDays(day, span - 1))
  }

  function getMoved(step: number): Date {
    if (view === 'day') {
      return addDays(day, step)
    }

    if (view === 'week') {
      return addDays(day, 7 * step)
    }

    if (view === 'month') {
      return addMonths(day, step)
    }

    return addDays(day, span * step)
  }

  function go(next: Date): void {
    onDateChange?.(toISO(next))
  }

  function onToday(): void {
    go(schedDay(schedDate(now) || new Date()))
  }

  function onPrevious(): void {
    go(getMoved(-1))
  }

  function onNext(): void {
    go(getMoved(1))
  }

  function onValueChange(value: string): void {
    const next = views.find((item) => item === value)

    if (next) {
      onViewChange?.(next)
    }
  }

  const title = getTitle()
  const items = views.map((item) => ({
    label: labels[item],
    value: item
  }))

  return h('div', { className: cx('gds-sched-bar', className) },
    h(Group, { label: t('schedule.toolbar', 'Calendar navigation') },
      h(Button, { onClick: onToday }, t('schedule.today', 'Today')),
      h(IconButton, {
        'aria-label': t('schedule.previous', 'Previous'),
        icon: 'left',
        onClick: onPrevious
      }),
      h(IconButton, {
        'aria-label': t('schedule.next', 'Next'),
        icon: 'right',
        onClick: onNext
      })
    ),
    h('h2', {
      'aria-live': 'polite',
      className: 'gds-sched-title gds-tnum'
    },
      title
    ),
    h(SegmentedControl, {
      items,
      label: t('schedule.view', 'View'),
      value: view,
      onValueChange
    })
  )
}

export { ScheduleToolbar }
