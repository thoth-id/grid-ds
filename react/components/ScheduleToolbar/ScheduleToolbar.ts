import { addDays, addMonths, schedDate, schedDay, toISO } from '../../../core/lib/dates';
import { cx } from '../../../core/lib/utils';
import { Button } from '../Button/Button';
import { Group } from '../Group/Group';
import { IconButton } from '../IconButton/IconButton';
import { SegmentedControl } from '../SegmentedControl/SegmentedControl';
import type { ScheduleDate } from '../WeekView/WeekView';
import { useLocale, useT } from '../../shared/i18n';
import { h } from '../../shared/react';
import type { ReactElement } from 'react';

export type ScheduleViewName = 'day' | 'week' | 'month' | 'agenda';
export interface ScheduleToolbarProps {
  view?: ScheduleViewName;
  /** Any day inside the range shown; for agenda, its first day. */
  date?: ScheduleDate;
  /** Called with an ISO date (YYYY-MM-DD). */
  onDateChange?: (date: string) => void;
  onViewChange?: (view: ScheduleViewName) => void;
  /** Views in the switch. Default all four. */
  views?: ScheduleViewName[];
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Days an agenda page covers, used for the title and prev/next. Default 14. */
  agendaDays?: number;
  /** What Today goes to. Defaults to the clock. */
  now?: ScheduleDate;
  locale?: string;
  className?: string;
}

function ScheduleToolbar(p: ScheduleToolbarProps): ReactElement {
  const t = useT(), locale = useLocale(p.locale), view = p.view || 'week', ws = p.weekStart || 0, span = p.agendaDays || 14;
  const d = schedDay(schedDate(p.date) || new Date());
  const views = p.views || ['day', 'week', 'month', 'agenda'];
  const labels: Record<ScheduleViewName, string> = { day: t('schedule.day', 'Day'), week: t('schedule.week', 'Week'), month: t('schedule.month', 'Month'), agenda: t('schedule.agenda', 'Agenda') };
  const range = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' });
  let title: string;
  if (view === 'day') title = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  else if (view === 'month') title = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(d);
  else {
    const a = view === 'week' ? addDays(d, -((d.getDay() - ws + 7) % 7)) : d;
    title = range.formatRange(a, addDays(a, view === 'week' ? 6 : span - 1));
  }
  function go(next: Date) { if (p.onDateChange) p.onDateChange(toISO(next)); }
  function move(n: number) {
    go(view === 'day' ? addDays(d, n) : view === 'week' ? addDays(d, 7 * n) : view === 'month' ? addMonths(d, n) : addDays(d, span * n));
  }
  return h('div', { className: cx('gds-sched-bar', p.className) },
    h(Group, { label: t('schedule.toolbar', 'Calendar navigation') },
      h(Button, { onClick: function () { go(schedDay(schedDate(p.now) || new Date())); } }, t('schedule.today', 'Today')),
      h(IconButton, { icon: 'left', 'aria-label': t('schedule.previous', 'Previous'), onClick: function () { move(-1); } }),
      h(IconButton, { icon: 'right', 'aria-label': t('schedule.next', 'Next'), onClick: function () { move(1); } })),
    h('h2', { className: 'gds-sched-title gds-tnum', 'aria-live': 'polite' }, title),
    h(SegmentedControl, {
      label: t('schedule.view', 'View'), value: view,
      items: views.map(function (v) { return { value: v, label: labels[v] }; }),
      onChange: function (v: string) {
        const next = views.find(function (x) { return x === v; });
        if (next && p.onViewChange) p.onViewChange(next);
      }
    }));
}

export { ScheduleToolbar };
