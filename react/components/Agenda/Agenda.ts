import { addDays, sameDay, schedCmp, schedDate, schedDay, schedNorm, schedRange, schedStatus, toISO } from '../../../core/lib/dates';
import type { SchedItem } from '../../../core/lib/dates';
import { cx } from '../../../core/lib/utils';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import type { ScheduleDate, ScheduleEvent, ScheduleResource } from '../WeekView/WeekView';
import { useSchedNow } from '../../shared/dates';
import { useLocale, useT } from '../../shared/i18n';
import { h, useState } from '../../shared/react';
import type { ReactElement } from 'react';

export interface AgendaProps {
  events?: ScheduleEvent[];
  /** Only list events from this day on. */
  date?: ScheduleDate;
  /** With date, only list this many days. */
  days?: number;
  /** Names for resourceId. */
  resources?: ScheduleResource[];
  /** Events shown first and added by each "Load more". Default 8. */
  pageSize?: number;
  onLoadMore?: () => void;
  onOpen?: (event: ScheduleEvent) => void;
  now?: ScheduleDate;
  label?: string;
  locale?: string;
  className?: string;
}

function Agenda(p: AgendaProps): ReactElement {
  const t = useT(), locale = useLocale(p.locale), now = useSchedNow(p.now);
  const step = p.pageSize || 8;
  const ls = useState(step), limit = ls[0], setLimit = ls[1];
  const tf = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' });
  const df = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short' });
  const date = schedDate(p.date);
  const from = date && schedDay(date), to = from && p.days ? addDays(from, p.days) : null;
  const names: Record<string, string> = {};
  (p.resources || []).forEach(function (r) { names[r.id] = r.name; });
  const items = schedNorm(p.events).filter(function (it) {
    const d = schedDay(it.s);
    return !from || (d >= from && (!to || d < to));
  }).sort(function (a, b) { return schedDay(a.s).getTime() - schedDay(b.s).getTime() || schedCmp(a, b); });
  const shown = items.slice(0, limit), groups: { day: Date; items: SchedItem<ScheduleEvent>[] }[] = [];
  shown.forEach(function (it) {
    const day = schedDay(it.s);
    let g = groups[groups.length - 1];
    if (!g || g.day.getTime() !== day.getTime()) groups.push(g = { day: day, items: [] });
    g.items.push(it);
  });
  const Row = p.onOpen ? 'button' : 'div';
  const onOpen = p.onOpen;

  return h('section', { 'aria-label': p.label || t('schedule.agendaLabel', 'Agenda'), className: cx('gds-agenda', p.className) },
    groups.map(function (g) {
      return h('div', { key: toISO(g.day), className: 'gds-agenda-day' },
        h('h3', { className: 'gds-agenda-head', 'aria-current': sameDay(g.day, now) ? 'date' : undefined }, df.format(g.day)),
        h('ul', { className: 'gds-agenda-list' }, g.items.map(function (it) {
          const ev = it.ev, tone = ev.tone || 'neutral';
          const sub = [ev.location, names[String(it.rid)]].filter(Boolean).join(', ');
          return h('li', { key: it.id },
            h(Row, { className: 'gds-agenda-row', ...(onOpen ? { type: 'button', onClick: function () { onOpen(ev); } } : {}) },
              h('span', { className: 'gds-agenda-time' }, it.allDay ? t('schedule.allDay', 'All day') : schedRange(tf, it)),
              h('span', { className: 'gds-agenda-main' },
                h('span', { className: cx('gds-agenda-title', tone === 'danger' && 'is-cancelled') }, ev.title),
                sub && h('span', { className: 'gds-agenda-sub' }, sub)),
              h(Badge, { tone: tone }, schedStatus(t, ev, true))));
        })));
    }),
    !items.length && h('div', { className: 'gds-agenda-empty' }, t('schedule.empty', 'No events')),
    items.length > shown.length && h('div', { className: 'gds-agenda-foot' },
      h(Button, { onClick: function () { setLimit(limit + step); if (p.onLoadMore) p.onLoadMore(); } }, t('schedule.loadMore', 'Load more'))));
}

export { Agenda };
