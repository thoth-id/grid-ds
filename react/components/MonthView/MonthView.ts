import { SCHED_ICON, addDays, sameDay, schedCmp, schedCount, schedDate, schedDay, schedNorm, schedOn, schedRange, schedStatus, toISO } from '../../../core/lib/dates';
import type { SchedItem } from '../../../core/lib/dates';
import { gridFmt } from '../../../core/lib/i18n';
import { cx } from '../../../core/lib/utils';
import { Popover } from '../Popover/Popover';
import type { ScheduleDate, ScheduleEvent } from '../WeekView/WeekView';
import { useSchedNow } from '../../shared/dates';
import { useLocale, useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { h, useRef, useState } from '../../shared/react';
import type { KeyboardEvent as ReactKeyboardEvent, ReactElement } from 'react';

export interface MonthViewProps {
  events?: ScheduleEvent[];
  /** Any day of the month shown. */
  date?: ScheduleDate;
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Events per day before "+N more". Default 3. */
  maxEvents?: number;
  now?: ScheduleDate;
  /** Click on a day, with its ISO date. */
  onDayClick?: (date: string) => void;
  onOpen?: (event: ScheduleEvent) => void;
  label?: string;
  locale?: string;
  className?: string;
}

function MonthView(p: MonthViewProps): ReactElement {
  const t = useT(), locale = useLocale(p.locale), ws = p.weekStart || 0, now = useSchedNow(p.now), max = p.maxEvents || 3;
  const base = schedDay(schedDate(p.date) || new Date()), y = base.getFullYear(), m = base.getMonth();
  const first = new Date(y, m, 1), last = new Date(y, m + 1, 0);
  const start = addDays(first, -((first.getDay() - ws + 7) % 7)), end = addDays(last, 6 - ((last.getDay() - ws + 7) % 7));
  const count = Math.round((end.getTime() - start.getTime()) / 864e5) + 1, weeks: Date[][] = [];
  for (let i = 0; i < count; i += 7) weeks.push(Array.from({ length: 7 }, function (_, j) { return addDays(start, i + j); }));
  const wdf = new Intl.DateTimeFormat(locale, { weekday: 'short' });
  const full = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' });
  const tf = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' });
  const items = schedNorm(p.events).sort(schedCmp);
  const fs = useState<string | null>(null), focusIso = fs[0], setFocus = fs[1];
  const rootRef = useRef<HTMLDivElement>(null);
  const inGrid = focusIso && focusIso >= toISO(start) && focusIso <= toISO(end);
  const roving = inGrid ? focusIso : toISO(base);

  function onDayKey(e: ReactKeyboardEvent<HTMLButtonElement>, d: Date) {
    const steps: Record<string, number | undefined> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    const step = steps[e.key];
    if (!step) return;
    const n = addDays(d, step);
    if (n < start || n > end) return;
    e.preventDefault();
    const b = rootRef.current && rootRef.current.querySelector<HTMLElement>('[data-iso="' + toISO(n) + '"]');
    if (b) b.focus();
  }

  function chip(it: SchedItem<ScheduleEvent>, tab: boolean, wide?: boolean): ReactElement {
    const ev = it.ev, tone = ev.tone || 'neutral', status = schedStatus(t, ev);
    const icon = SCHED_ICON[tone];
    return h('button', {
      key: it.id, type: 'button', tabIndex: tab ? 0 : -1,
      className: cx('gds-sched-chip', 'gds-sched-chip--' + tone, wide && 'is-wide'),
      'aria-label': [ev.title, it.allDay ? t('schedule.allDay', 'All day') : schedRange(tf, it), status].filter(Boolean).join(', '),
      onClick: function () { if (p.onOpen) p.onOpen(ev); }
    },
      icon && h(Icon, { name: icon, size: 12 }),
      !it.allDay && h('span', { className: 'gds-sched-chip-time' }, wide ? schedRange(tf, it) : tf.format(it.s)),
      h('span', { className: 'gds-sched-chip-title' }, ev.title));
  }

  return h('div', { ref: rootRef, role: 'grid', 'aria-label': p.label || t('schedule.monthLabel', 'Month calendar'), className: cx('gds-month', p.className) },
    h('div', { role: 'row', className: 'gds-month-row gds-month-head' },
      weeks[0].map(function (d) { return h('div', { key: d.getDay(), role: 'columnheader', className: 'gds-month-wd' }, wdf.format(d)); })),
    weeks.map(function (week) {
      return h('div', { key: toISO(week[0]), role: 'row', className: 'gds-month-row' }, week.map(function (d, col) {
        const iso = toISO(d), evs = items.filter(function (it) { return schedOn(it, d); }), tab = iso === roving, today = sameDay(d, now);
        return h('div', { key: iso, role: 'gridcell', className: cx('gds-month-cell', d.getMonth() !== m && 'is-out') },
          h('button', {
            type: 'button', 'data-iso': iso, tabIndex: tab ? 0 : -1, 'aria-current': today ? 'date' : undefined,
            className: cx('gds-month-day gds-tnum', today && 'is-today'),
            'aria-label': full.format(d) + (evs.length ? ', ' + schedCount(t, evs.length) : ''),
            onFocus: function () { setFocus(iso); },
            onClick: function () { if (p.onDayClick) p.onDayClick(iso); },
            onKeyDown: function (e: ReactKeyboardEvent<HTMLButtonElement>) { onDayKey(e, d); }
          }, d.getDate()),
          evs.slice(0, max).map(function (it) { return chip(it, tab); }),
          evs.length > max && h(Popover, {
            label: full.format(d), align: col > 3 ? 'end' : undefined, width: 280,
            trigger: h('button', { type: 'button', tabIndex: tab ? 0 : -1, className: 'gds-sched-more' }, gridFmt(t('schedule.more', '+{n} more'), { n: evs.length - max }))
          },
            h('div', { className: 'gds-month-pop' },
              h('strong', { className: 'gds-month-pop-title' }, full.format(d)),
              h('ul', { className: 'gds-month-pop-list' }, evs.map(function (it) { return h('li', { key: it.id }, chip(it, true, true)); })))));
      }));
    }));
}

export { MonthView };
