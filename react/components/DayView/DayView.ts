import { sameDay, schedDate, schedDay, schedNorm, toISO } from '../../../core/lib/dates';
import { SchedGrid, useSchedNow } from '../../shared/dates';
import type { SchedCol, SchedGridProps } from '../../shared/dates';
import { useLocale, useT } from '../../shared/i18n';
import { React, h } from '../../shared/react';
import type { ScheduleGridProps, ScheduleResource } from '../WeekView/WeekView';
import type { ReactElement } from 'react';

export interface DayViewProps extends ScheduleGridProps {
  /** One column per resource. Events match by resourceId. Without it, one column. */
  resources?: ScheduleResource[];
}

function DayView(p: DayViewProps): ReactElement {
  const t = useT(), locale = useLocale(p.locale), now = useSchedNow(p.now);
  const d = schedDay(schedDate(p.date) || new Date());
  const wd = new Intl.DateTimeFormat(locale, { weekday: 'short' }), dn = new Intl.DateTimeFormat(locale, { day: 'numeric' });
  const full = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(d);
  const today = sameDay(d, now), resources = p.resources;
  const cols: SchedCol[] = resources && resources.length ? resources.map(function (r) {
    return {
      key: String(r.id), date: d, rid: r.id, today: today, aria: r.name + ', ' + full,
      head: h('span', { className: 'gds-sched-res' }, h('span', { className: 'gds-sched-res-name' }, r.name), r.sub && h('span', { className: 'gds-sched-res-sub' }, r.sub))
    };
  }) : [{
    key: toISO(d), date: d, today: today, aria: full,
    head: h(React.Fragment, null, h('span', { className: 'gds-sched-wd' }, wd.format(d)), h('span', { className: 'gds-sched-dn gds-tnum' }, dn.format(d)))
  }];
  // SchedGrid types its callbacks with the looser SchedEvent; the events passed in are the ScheduleEvent objects.
  return h(SchedGrid, { ...p, cols: cols, items: schedNorm(p.events), now: now, label: p.label || t('schedule.dayLabel', 'Day schedule') } as SchedGridProps);
}

export { DayView };
