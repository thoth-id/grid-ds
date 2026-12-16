import { sameDay, schedDate, schedDay, schedNorm, toISO } from '../../../../core/src/dates'
import { SchedGrid, useSchedNow } from '../../shared/dates'
import type { SchedCol, SchedGridProps } from '../../shared/dates'
import { useLocale, useT } from '../../shared/i18n'
import { React, h } from '../../shared/react'
import type { ScheduleGridProps, ScheduleResource } from '../WeekView/WeekView'
import type { ReactElement } from 'react'

export interface DayViewProps extends ScheduleGridProps {
  /** One column per resource. Events match by resourceId. Without it, one column. */
  resources?: ScheduleResource[]
}

function DayView(props: DayViewProps): ReactElement {
  const {
    date: dateProp,
    events,
    label,
    locale: localeProp,
    now: nowProp,
    resources
  } = props
  const t = useT()
  const locale = useLocale(localeProp)
  const now = useSchedNow(nowProp)
  const day = schedDay(schedDate(dateProp) || new Date())
  const weekdayFormat = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  const dayNumberFormat = new Intl.DateTimeFormat(locale, { day: 'numeric' })
  const fullFormat = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    weekday: 'long'
  })
  const fullDate = fullFormat.format(day)
  const isToday = sameDay(day, now)

  function getResourceCol(resource: ScheduleResource): SchedCol {
    return {
      aria: resource.name + ', ' + fullDate,
      date: day,
      head: h('span', { className: 'gds-sched-res' },
        h('span', { className: 'gds-sched-res-name' }, resource.name),
        resource.sub && h('span', { className: 'gds-sched-res-sub' }, resource.sub)
      ),
      key: String(resource.id),
      rid: resource.id,
      today: isToday
    }
  }

  function getDayViewCols(): SchedCol[] {
    if (resources?.length) {
      return resources.map(getResourceCol)
    }

    return [
      {
        aria: fullDate,
        date: day,
        head: h(React.Fragment, null,
          h('span', { className: 'gds-sched-wd' }, weekdayFormat.format(day)),
          h('span', { className: 'gds-sched-dn gds-tnum' }, dayNumberFormat.format(day))
        ),
        key: toISO(day),
        today: isToday
      }
    ]
  }

  const cols = getDayViewCols()

  // SchedGrid types its callbacks with the looser SchedEvent; the events passed in are the ScheduleEvent objects.
  return h(SchedGrid, {
    ...props,
    cols,
    items: schedNorm(events),
    label: label || t('schedule.dayLabel', 'Day schedule'),
    now
  } as SchedGridProps)
}

export { DayView }
