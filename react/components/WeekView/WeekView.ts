import { addDays, sameDay, schedDate, schedDay, schedNorm, toISO } from '../../../core/lib/dates';
import { SchedGrid, useSchedNow } from '../../shared/dates';
import type { SchedCol, SchedGridProps } from '../../shared/dates';
import { useLocale, useT } from '../../shared/i18n';
import { React, h } from '../../shared/react';
import type { Tone } from '../../shared/types';
import type { RowId } from '../Table/Table';
import type { ReactElement, ReactNode } from 'react';

/** Local date and time: a Date, 'YYYY-MM-DD' or 'YYYY-MM-DDTHH:mm'. */
export type ScheduleDate = Date | string;
export interface ScheduleEvent {
  id: RowId;
  title: string;
  /** Local start. */
  start: ScheduleDate;
  /** Local end. Defaults to start. For an all-day event, the last day it covers. */
  end?: ScheduleDate;
  allDay?: boolean;
  /** neutral is confirmed, warning is pending, danger is cancelled (struck through). */
  tone?: Tone;
  /** Text for the status Badge in Agenda and for screen readers. Defaults to a text for the tone. */
  status?: string;
  /** Shown under the title in tall events and in Agenda. */
  location?: string;
  /** Column in DayView, row detail in Agenda. */
  resourceId?: RowId;
}
export interface ScheduleResource {
  id: RowId;
  name: string;
  /** Second line under the name, such as a specialty or room. */
  sub?: string;
}
export interface ScheduleChange {
  /** Local 'YYYY-MM-DDTHH:mm'. */
  start: string;
  end: string;
  resourceId?: RowId;
}
export interface ScheduleGridProps {
  events?: ScheduleEvent[];
  /** Any day of the week or day shown. */
  date?: ScheduleDate;
  /** First visible hour. Default 8. */
  startHour?: number;
  /** Hour where the grid ends, up to 24. Default 18. */
  endHour?: number;
  /** Minutes per slot: 15, 30 or 60. Events snap to it. Default 30. */
  slot?: 15 | 30 | 60;
  /** Hours outside workStart and workEnd are shaded. */
  workStart?: number;
  workEnd?: number;
  /** Weekdays (0 = Sunday) that are working days. Others are shaded. */
  workDays?: number[];
  /** Current time for the line. Defaults to the clock, refreshed every minute. */
  now?: ScheduleDate;
  /** Click on an empty slot. resourceId is the DayView column. */
  onSlotClick?: (start: string, resourceId?: RowId) => void;
  /** Drag over empty slots. */
  onCreate?: (start: string, end: string, resourceId?: RowId) => void;
  /** An event was dragged or resized. Update `events` to keep it. */
  onChange?: (event: ScheduleEvent, change: ScheduleChange) => void;
  /** Click or Enter on an event. */
  onOpen?: (event: ScheduleEvent) => void;
  renderEvent?: (event: ScheduleEvent) => ReactNode;
  /** Turns dragging, resizing and slot clicks off. Events can still be opened. */
  readOnly?: boolean;
  /** Always show the all-day row. It also shows when an event needs it. */
  allDayRow?: boolean;
  /** Maximum height in px; the grid scrolls and the header stays. */
  height?: number;
  /** Accessible name of the grid. */
  label?: string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  className?: string;
}
export interface WeekViewProps extends ScheduleGridProps {
  /** 0 = Sunday, 1 = Monday */
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
}

function WeekView(p: WeekViewProps): ReactElement {
  const t = useT(), locale = useLocale(p.locale), ws = p.weekStart || 0, now = useSchedNow(p.now);
  const base = schedDay(schedDate(p.date) || new Date());
  const first = addDays(base, -((base.getDay() - ws + 7) % 7));
  const wd = new Intl.DateTimeFormat(locale, { weekday: 'short' }), dn = new Intl.DateTimeFormat(locale, { day: 'numeric' });
  const full = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' });
  const cols: SchedCol[] = [];
  for (let i = 0; i < 7; i++) {
    const d = addDays(first, i), today = sameDay(d, now);
    cols.push({
      key: toISO(d), date: d, today: today, aria: full.format(d),
      head: h(React.Fragment, null, h('span', { className: 'gds-sched-wd' }, wd.format(d)), h('span', { className: 'gds-sched-dn gds-tnum' }, dn.format(d)))
    });
  }
  // SchedGrid types its callbacks with the looser SchedEvent; the events passed in are the ScheduleEvent objects.
  return h(SchedGrid, { ...p, cols: cols, items: schedNorm(p.events), now: now, label: p.label || t('schedule.weekLabel', 'Week schedule') } as SchedGridProps);
}

export { WeekView };
