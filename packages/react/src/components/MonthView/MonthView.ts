import {
  SCHED_ICON,
  addDays,
  sameDay,
  schedCmp,
  schedCount,
  schedDate,
  schedDay,
  schedNorm,
  schedOn,
  schedRange,
  schedStatus,
  toISO
} from '../../../../web/src/dates'
import type { SchedItem } from '../../../../web/src/dates'
import { gridFmt } from '../../../../web/src/i18n'
import { cx } from '../../../../web/src/utils'
import { Popover } from '../Popover/Popover'
import type { ScheduleDate, ScheduleEvent, ScheduleWeekStart } from '../WeekView/WeekView'
import { useSchedNow } from '../../shared/dates'
import { useLocale, useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { h, useRef, useState } from '../../shared/react'
import type { KeyboardEvent as ReactKeyboardEvent, ReactElement } from 'react'

export interface MonthViewProps {
  className?: string
  /** Any day of the month shown. */
  date?: ScheduleDate
  events?: ScheduleEvent[]
  label?: string
  locale?: string
  /** Events per day before "+N more". Default 3. */
  maxEvents?: number
  now?: ScheduleDate
  weekStart?: ScheduleWeekStart
  /** Click on a day, with its ISO date. */
  onDayClick?: (date: string) => void
  onSelect?: (event: ScheduleEvent) => void
}

const MONTH_VIEW_DAY_MS = 864e5

const MONTH_VIEW_KEY_STEPS: Record<string, number | undefined> = {
  ArrowDown: 7,
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7
}

function MonthView(props: MonthViewProps): ReactElement {
  const {
    className,
    date: dateProp,
    events,
    label,
    locale: localeProp,
    maxEvents,
    now: nowProp,
    weekStart: weekStartProp,
    onDayClick,
    onSelect
  } = props
  const weekStart = weekStartProp || 0
  const t = useT()
  const locale = useLocale(localeProp)
  const now = useSchedNow(nowProp)
  const [focusIso, setFocusIso] = useState<string | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const max = maxEvents || 3
  const base = schedDay(schedDate(dateProp) || new Date())
  const month = base.getMonth()
  const first = new Date(base.getFullYear(), month, 1)
  const last = new Date(base.getFullYear(), month + 1, 0)
  const start = addDays(first, -((first.getDay() - weekStart + 7) % 7))
  const end = addDays(last, 6 - ((last.getDay() - weekStart + 7) % 7))
  const dayCount = Math.round((end.getTime() - start.getTime()) / MONTH_VIEW_DAY_MS) + 1
  const weeks: Date[][] = []

  for (let index = 0; index < dayCount; index += 7) {
    weeks.push(Array.from({ length: 7 }, (_, offset) => addDays(start, index + offset)))
  }

  const weekdayFormat = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  const fullFormat = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    weekday: 'long'
  })
  const timeFormat = new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit'
  })
  const items = schedNorm(events).sort(schedCmp)
  const startIso = toISO(start)
  const endIso = toISO(end)
  const isAfterStart = focusIso !== null && focusIso >= startIso
  const isBeforeEnd = focusIso !== null && focusIso <= endIso
  let rovingIso = toISO(base)

  if (focusIso && isAfterStart && isBeforeEnd) {
    rovingIso = focusIso
  }

  function onDayKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>, day: Date): void {
    const step = MONTH_VIEW_KEY_STEPS[event.key]

    if (!step) {
      return
    }

    const next = addDays(day, step)

    const isBeforeStart = next < start
    const isAfterEnd = next > end

    if (isBeforeStart || isAfterEnd) {
      return
    }

    event.preventDefault()

    const button = rootRef.current?.querySelector<HTMLElement>('[data-iso="' + toISO(next) + '"]')

    button?.focus()
  }

  function renderChip(
    item: SchedItem<ScheduleEvent>,
    isTabbable: boolean,
    isWide?: boolean
  ): ReactElement {
    const event = item.ev
    const tone = event.tone || 'neutral'
    const status = schedStatus(t, event)
    const icon = SCHED_ICON[tone]
    const when = item.allDay ? t('schedule.allDay', 'All day') : schedRange(timeFormat, item)
    const time = isWide ? schedRange(timeFormat, item) : timeFormat.format(item.s)
    const ariaLabel = [event.title, when, status].filter(Boolean).join(', ')

    function onClick(): void {
      onSelect?.(event)
    }

    return h('button', {
      key: item.id,
      'aria-label': ariaLabel,
      className: cx('gds-sched-chip', 'gds-sched-chip--' + tone, isWide && 'is-wide'),
      tabIndex: isTabbable ? 0 : -1,
      type: 'button',
      onClick
    },
      icon && h(Icon, {
        name: icon,
        size: 12
      }),
      !item.allDay && h('span', { className: 'gds-sched-chip-time' }, time),
      h('span', { className: 'gds-sched-chip-title' }, event.title)
    )
  }

  function renderWeekday(day: Date): ReactElement {
    return h('div', {
      key: day.getDay(),
      className: 'gds-month-wd',
      role: 'columnheader'
    },
      weekdayFormat.format(day)
    )
  }

  function renderDay(day: Date, column: number): ReactElement {
    const iso = toISO(day)
    const dayEvents = items.filter((item) => schedOn(item, day))
    const isTabbable = iso === rovingIso
    const isToday = sameDay(day, now)
    const fullDate = fullFormat.format(day)
    const hasOverflow = dayEvents.length > max
    const countLabel = dayEvents.length ? ', ' + schedCount(t, dayEvents.length) : ''
    const moreText = gridFmt(t('schedule.more', '+{n} more'), { n: dayEvents.length - max })

    function onFocus(): void {
      setFocusIso(iso)
    }

    function onClick(): void {
      onDayClick?.(iso)
    }

    function onKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>): void {
      onDayKeyDown(event, day)
    }

    function renderVisibleChip(item: SchedItem<ScheduleEvent>): ReactElement {
      return renderChip(item, isTabbable)
    }

    function renderPopoverItem(item: SchedItem<ScheduleEvent>): ReactElement {
      return h('li', { key: item.id }, renderChip(item, true, true))
    }

    return h('div', {
      key: iso,
      className: cx('gds-month-cell', day.getMonth() !== month && 'is-out'),
      role: 'gridcell'
    },
      h('button', {
        'aria-current': isToday ? 'date' : undefined,
        'aria-label': fullDate + countLabel,
        className: cx('gds-month-day gds-tnum', isToday && 'is-today'),
        'data-iso': iso,
        tabIndex: isTabbable ? 0 : -1,
        type: 'button',
        onClick,
        onFocus,
        onKeyDown
      },
        day.getDate()
      ),
      dayEvents.slice(0, max).map(renderVisibleChip),
      hasOverflow && h(Popover, {
        align: column > 3 ? 'end' : undefined,
        label: fullDate,
        width: 280
      },
        h(Popover.Trigger, null,
          h('button', {
            className: 'gds-sched-more',
            tabIndex: isTabbable ? 0 : -1,
            type: 'button'
          },
            moreText
          )
        ),
        h(Popover.Content, null,
          h('div', { className: 'gds-month-pop' },
            h('strong', { className: 'gds-month-pop-title' }, fullDate),
            h('ul', { className: 'gds-month-pop-list' }, dayEvents.map(renderPopoverItem))
          )
        )
      )
    )
  }

  function renderWeek(week: Date[]): ReactElement {
    return h('div', {
      key: toISO(week[0]),
      className: 'gds-month-row',
      role: 'row'
    },
      week.map(renderDay)
    )
  }

  return h('div', {
    ref: rootRef,
    'aria-label': label || t('schedule.monthLabel', 'Month calendar'),
    className: cx('gds-month', className),
    role: 'grid'
  },
    h('div', {
      className: 'gds-month-row gds-month-head',
      role: 'row'
    },
      weeks[0].map(renderWeekday)
    ),
    weeks.map(renderWeek)
  )
}

export { MonthView }
