import { addDays, sameDay, schedDate, schedDay, schedNorm, toISO } from '../../../../core/src/dates'
import { SchedGrid, useSchedNow } from '../../shared/dates'
import type { SchedCol, SchedGridProps } from '../../shared/dates'
import { useLocale, useT } from '../../shared/i18n'
import { React, h } from '../../shared/react'
import type { Tone } from '../../shared/types'
import type { RowId } from '../Table/Table'
import type { ReactElement, ReactNode } from 'react'

/** Local date and time: a Date, 'YYYY-MM-DD' or 'YYYY-MM-DDTHH:mm'. */
export type ScheduleDate = Date | string

export type ScheduleSlot =
  | 15
  | 30
  | 60

export type ScheduleWeekStart =
  | 0
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6

export interface ScheduleEvent {
  allDay?: boolean
  /** Local end. Defaults to start. For an all-day event, the last day it covers. */
  end?: ScheduleDate
  id: RowId
  /** Shown under the title in tall events and in Agenda. */
  location?: string
  /** Column in DayView, row detail in Agenda. */
  resourceId?: RowId
  /** Local start. */
  start: ScheduleDate
  /** Text for the status Badge in Agenda and for screen readers. Defaults to a text for the tone. */
  status?: string
  title: string
  /** neutral is confirmed, warning is pending, danger is cancelled (struck through). */
  tone?: Tone
}

export interface ScheduleResource {
  id: RowId
  name: string
  /** Second line under the name, such as a specialty or room. */
  sub?: string
}

export interface ScheduleChange {
  end: string
  resourceId?: RowId
  /** Local 'YYYY-MM-DDTHH:mm'. */
  start: string
}

export interface ScheduleGridProps {
  /** Always show the all-day row. It also shows when an event needs it. */
  allDayRow?: boolean
  className?: string
  /** Any day of the week or day shown. */
  date?: ScheduleDate
  /** Hour where the grid ends, up to 24. Default 18. */
  endHour?: number
  events?: ScheduleEvent[]
  /** Maximum height in px; the grid scrolls and the header stays. */
  height?: number
  /** Accessible name of the grid. */
  label?: string
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string
  /** Current time for the line. Defaults to the clock, refreshed every minute. */
  now?: ScheduleDate
  /** Turns dragging, resizing and slot clicks off. Events can still be opened. */
  readOnly?: boolean
  renderEvent?: (event: ScheduleEvent) => ReactNode
  /** Minutes per slot: 15, 30 or 60. Events snap to it. Default 30. */
  slot?: ScheduleSlot
  /** First visible hour. Default 8. */
  startHour?: number
  /** Weekdays (0 = Sunday) that are working days. Others are shaded. */
  workDays?: number[]
  workEnd?: number
  /** Hours outside workStart and workEnd are shaded. */
  workStart?: number
  /** Drag over empty slots. */
  onCreate?: (start: string, end: string, resourceId?: RowId) => void
  /** An event was dragged or resized. Update `events` to keep it. */
  onEventChange?: (event: ScheduleEvent, change: ScheduleChange) => void
  /** Click or Enter on an event. */
  onSelect?: (event: ScheduleEvent) => void
  /** Click on an empty slot. resourceId is the DayView column. */
  onSlotClick?: (start: string, resourceId?: RowId) => void
}

export interface WeekViewProps extends ScheduleGridProps {
  /** 0 = Sunday, 1 = Monday */
  weekStart?: ScheduleWeekStart
}

function WeekView(props: WeekViewProps): ReactElement {
  const {
    date: dateProp,
    events,
    label,
    locale: localeProp,
    now: nowProp,
    weekStart: weekStartProp
  } = props
  const weekStart = weekStartProp || 0
  const t = useT()
  const locale = useLocale(localeProp)
  const now = useSchedNow(nowProp)
  const base = schedDay(schedDate(dateProp) || new Date())
  const first = addDays(base, -((base.getDay() - weekStart + 7) % 7))
  const weekdayFormat = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  const dayNumberFormat = new Intl.DateTimeFormat(locale, { day: 'numeric' })
  const fullFormat = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    weekday: 'long'
  })
  const columns: SchedCol[] = []

  for (let index = 0; index < 7; index++) {
    const day = addDays(first, index)

    columns.push({
      aria: fullFormat.format(day),
      date: day,
      head: h(React.Fragment, null,
        h('span', { className: 'gds-sched-wd' }, weekdayFormat.format(day)),
        h('span', { className: 'gds-sched-dn gds-tnum' }, dayNumberFormat.format(day))
      ),
      key: toISO(day),
      today: sameDay(day, now)
    })
  }

  // SchedGrid types its callbacks with the looser SchedEvent; the events passed in are the ScheduleEvent objects.
  return h(SchedGrid, {
    ...props,
    cols: columns,
    items: schedNorm(events),
    label: label || t('schedule.weekLabel', 'Week schedule'),
    now
  } as SchedGridProps)
}

export { WeekView }
