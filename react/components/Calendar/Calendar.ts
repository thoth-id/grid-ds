import { addDays, addMonths, fromISO, sameDay, toISO } from '../../../core/lib/dates';
import { cx } from '../../../core/lib/utils';
import { useControlled } from '../../shared/hooks';
import { useLocale, useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { h, useEffect, useRef, useState } from '../../shared/react';
import type { KeyboardEvent, ReactElement } from 'react';

export interface CalendarProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Defaults to the GridProvider locale. */
  locale?: string;
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  min?: string;
  max?: string;
  className?: string;
}

/** The month grid: the day in focus and the selected day are kept by the caller. */
export interface CalendarGridProps {
  value?: Date | null;
  focus: Date;
  setFocus: (d: Date) => void;
  locale?: string;
  weekStart?: number;
  min?: Date | null;
  max?: Date | null;
  autoFocus?: boolean;
  onClose: () => void;
  onSelect: (d: Date) => void;
}

function Calendar(p: CalendarGridProps): ReactElement {
  const t = useT(), locale = useLocale(p.locale);
  const focus = p.focus, ws = p.weekStart || 0;
  const y = focus.getFullYear(), m = focus.getMonth();
  const first = new Date(y, m, 1);
  const start = addDays(first, -((first.getDay() - ws + 7) % 7));
  const days: Date[] = [];
  for (let i = 0; i < 42; i++) days.push(addDays(start, i));
  const wd = new Intl.DateTimeFormat(locale, { weekday: 'short' });
  const full = new Intl.DateTimeFormat(locale, { dateStyle: 'full' });
  const title = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(first);
  const today = new Date();
  const grid = useRef<HTMLDivElement>(null);

  useEffect(function () {
    const g = grid.current; if (!g) return;
    if (!p.autoFocus && !g.contains(document.activeElement)) return;
    const b = g.querySelector<HTMLElement>('[tabindex="0"]'); if (b) b.focus({ preventScroll: true });
  }, [focus.getTime()]);

  function blocked(d: Date): boolean { return !!((p.min && d < p.min) || (p.max && d > p.max)); }
  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    const dow = (focus.getDay() - ws + 7) % 7;
    let d: Date | null = null;
    if (steps[e.key] !== undefined) d = addDays(focus, steps[e.key]);
    else if (e.key === 'PageUp') d = addMonths(focus, -1);
    else if (e.key === 'PageDown') d = addMonths(focus, 1);
    else if (e.key === 'Home') d = addDays(focus, -dow);
    else if (e.key === 'End') d = addDays(focus, 6 - dow);
    else if (e.key === 'Escape') { e.preventDefault(); p.onClose(); return; }
    if (d) { e.preventDefault(); p.setFocus(d); }
  }

  return h('div', { className: 'gds-cal' },
    h('div', { className: 'gds-cal-head' },
      h('button', { type: 'button', className: 'gds-btn gds-btn--ghost gds-cal-nav', 'aria-label': t('calendar.previous'), onClick: function () { p.setFocus(addMonths(focus, -1)); } }, h(Icon, { name: 'left' })),
      h('div', { className: 'gds-cal-title', 'aria-live': 'polite' }, title),
      h('button', { type: 'button', className: 'gds-btn gds-btn--ghost gds-cal-nav', 'aria-label': t('calendar.next'), onClick: function () { p.setFocus(addMonths(focus, 1)); } }, h(Icon, { name: 'right' }))),
    h('div', { className: 'gds-cal-grid', ref: grid, onKeyDown: onKey },
      days.slice(0, 7).map(function (d, j) { return h('div', { key: 'w' + j, className: 'gds-cal-wd', 'aria-hidden': true }, wd.format(d)); }),
      days.map(function (d) {
        const isToday = sameDay(d, today);
        return h('button', {
          key: toISO(d), type: 'button',
          tabIndex: sameDay(d, focus) ? 0 : -1,
          className: cx('gds-day', d.getMonth() !== m && 'is-out', isToday && 'is-today'),
          'aria-pressed': sameDay(d, p.value),
          'aria-current': isToday ? 'date' : undefined,
          'aria-label': full.format(d),
          disabled: blocked(d),
          onClick: function () { p.onSelect(d); }
        }, d.getDate());
      })));
}

function CalendarBox(p: CalendarProps): ReactElement {
  const vs = useControlled(p.value, p.defaultValue || ''), value = vs[0], setValue = vs[1];
  const selected = fromISO(value);
  const fs = useState(selected || new Date()), focus = fs[0], setFocus = fs[1];
  return h('div', { className: cx('gds-cal-box', p.className) },
    h(Calendar, {
      value: selected, focus: focus, setFocus: setFocus, locale: p.locale, weekStart: p.weekStart,
      min: fromISO(p.min), max: fromISO(p.max), onClose: function () {},
      onSelect: function (d) { const v = toISO(d); setValue(v); setFocus(d); if (p.onChange) p.onChange(v); }
    }));
}

export { Calendar, CalendarBox };
