import { addDays, addMonths, dateRangeFirst, dateRangeIndex, dateRangePresets, fromISO, sameDay, toISO } from '../../../core/lib/dates';
import { cx } from '../../../core/lib/utils';
import { Input } from '../Input/Input';
import { useControlled } from '../../shared/hooks';
import { useLocale, useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { inputField, inputId } from '../../shared/input';
import type { InputAffixProps, InputBaseProps } from '../../shared/input';
import { pickerClear, pickerName, pickerShell, pickerState, pickerTrigger } from '../../shared/pickers';
import { h, useEffect, useRef, useState } from '../../shared/react';
import type { ForwardRefExoticComponent, KeyboardEvent, RefAttributes } from 'react';
import type { IconName } from '../../../core/lib/icons';

export interface DateRange {
  /** ISO date, YYYY-MM-DD */
  start: string;
  /** ISO date, YYYY-MM-DD */
  end: string;
}
export interface DateRangePreset {
  label: string;
  value: DateRange | (() => DateRange);
}
export type InputDateRangeProps = InputBaseProps<DateRange | null, HTMLButtonElement, InputAffixProps & {
  /** Quick ranges listed beside the calendars. Pass false to hide them. */
  presets?: DateRangePreset[] | false;
  /** ISO date, YYYY-MM-DD */
  min?: string;
  /** ISO date, YYYY-MM-DD */
  max?: string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  /** 0 = Sunday, 1 = Monday */
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  defaultOpen?: boolean;
}>;

interface InputDateRangeMonthProps {
  month: Date;
  focus: Date;
  lo: Date | null;
  hi: Date | null;
  min: Date | null;
  max: Date | null;
  locale?: string;
  weekStart?: number;
  showPrev: boolean;
  showNext: boolean;
  onNav: (dir: number) => void;
  onPick: (d: Date) => void;
  onHover: (d: Date | null) => void;
}

function inputRangeWide() {
  return typeof window === 'undefined' || !window.matchMedia || window.matchMedia('(min-width: 640px)').matches;
}

function InputDateRangeMonth(p: InputDateRangeMonthProps) {
  const t = useT();
  const y = p.month.getFullYear(), m = p.month.getMonth();
  const first = new Date(y, m, 1), ws = p.weekStart || 0;
  const lead = (first.getDay() - ws + 7) % 7;
  const wd = new Intl.DateTimeFormat(p.locale, { weekday: 'short' });
  const full = new Intl.DateTimeFormat(p.locale, { dateStyle: 'full' });
  const title = new Intl.DateTimeFormat(p.locale, { month: 'long', year: 'numeric' }).format(first);
  const today = new Date(), cells: Date[] = [];
  for (let i = 0; i < 42; i++) cells.push(addDays(first, i - lead));
  function nav(dir: number, label: string, icon: IconName) {
    return h('button', { type: 'button', className: 'gds-btn gds-btn--ghost gds-cal-nav', 'aria-label': label, onClick: function () { p.onNav(dir); } }, h(Icon, { name: icon }));
  }
  const spacer = h('span', { className: 'gds-cal-nav', 'aria-hidden': true });
  return h('div', { className: 'gds-drp-month' },
    h('div', { className: 'gds-cal-head' },
      p.showPrev ? nav(-1, t('calendar.previous'), 'left') : spacer,
      h('div', { className: 'gds-cal-title', 'aria-live': 'polite' }, title),
      p.showNext ? nav(1, t('calendar.next'), 'right') : spacer),
    h('div', { className: 'gds-cal-grid' },
      cells.slice(0, 7).map(function (d, j) { return h('div', { key: 'w' + j, className: 'gds-cal-wd', 'aria-hidden': true }, wd.format(d)); }),
      cells.map(function (d) {
        if (d.getMonth() !== m) return h('div', { key: toISO(d), className: 'gds-drp-pad', 'aria-hidden': true });
        const isStart = sameDay(d, p.lo), isEnd = sameDay(d, p.hi);
        const inside = p.lo && p.hi && d > p.lo && d < p.hi;
        const isToday = sameDay(d, today);
        return h('button', {
          key: toISO(d), type: 'button',
          tabIndex: sameDay(d, p.focus) ? 0 : -1,
          className: cx('gds-day', inside && 'is-range', isToday && 'is-today'),
          'aria-pressed': isStart || isEnd,
          'aria-current': isToday ? 'date' : undefined,
          'aria-label': full.format(d),
          disabled: !!((p.min && d < p.min) || (p.max && d > p.max)),
          onClick: function () { p.onPick(d); },
          onPointerEnter: function () { p.onHover(d); },
          onPointerLeave: function () { p.onHover(null); }
        }, d.getDate());
      })));
}

const InputDateRange: ForwardRefExoticComponent<InputDateRangeProps & RefAttributes<HTMLButtonElement>> = inputField<DateRange | null, HTMLButtonElement, InputDateRangeProps>(function InputDateRange(p, ref) {
  const t = useT(), locale = useLocale(p.locale);
  const id = inputId(p);
  const vs = useControlled(p.value, p.defaultValue === undefined ? null : p.defaultValue), value = vs[0], setValue = vs[1];
  const start = value && fromISO(value.start), end = value && fromISO(value.end);
  const ws = useState(inputRangeWide), wide = ws[0], setWide = ws[1];
  const vw = useState(dateRangeFirst(start || new Date())), view = vw[0], setView = vw[1];
  const fs = useState(start || new Date()), focus = fs[0], setFocusRaw = fs[1];
  const as = useState<Date | null>(null), anchor = as[0], setAnchor = as[1];
  const hs = useState<Date | null>(null), hover = hs[0], setHover = hs[1];
  const months = useRef<HTMLDivElement>(null);
  const st = pickerState(p, ref, function () {
    const f = start || new Date();
    setFocusRaw(f); setView(dateRangeFirst(f)); setAnchor(null);
  }, function () { setAnchor(null); setHover(null); });
  const min = fromISO(p.min), max = fromISO(p.max);
  const presets = p.presets === false ? [] : (p.presets || dateRangePresets(t));
  const span = wide ? 1 : 0;
  const fmt = new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short', year: 'numeric' });

  useEffect(function () {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 640px)');
    function on() { setWide(mq.matches); }
    mq.addEventListener('change', on);
    return function () { mq.removeEventListener('change', on); };
  }, []);

  useEffect(function () {
    const box = months.current; if (!st.open || !box) return;
    if (!st.user.current && !(document.activeElement && box.contains(document.activeElement) && document.activeElement.classList.contains('gds-day'))) return;
    const b = box.querySelector<HTMLElement>('.gds-day[tabindex="0"]'); if (b) b.focus({ preventScroll: true });
  }, [focus.getTime(), st.open]);

  function reveal(d: Date, v: Date): Date {
    const i = dateRangeIndex(d), lo = dateRangeIndex(v);
    if (i < lo) return dateRangeFirst(d);
    if (i > lo + span) return dateRangeFirst(addMonths(d, -span));
    return v;
  }
  function setFocus(d: Date) {
    if (min && d < min) d = min;
    if (max && d > max) d = max;
    setFocusRaw(d); setView(reveal(d, view));
  }
  function commit(v: DateRange | null) {
    if (p.locked) return;
    setValue(v);
    if (p.onValueChange) p.onValueChange(v);
  }
  function pick(d: Date) {
    setFocusRaw(d);
    if (!anchor) { setAnchor(d); return; }
    const a = anchor < d ? anchor : d, b = anchor < d ? d : anchor;
    commit({ start: toISO(a), end: toISO(b) });
    st.close();
  }
  function nav(dir: number) {
    setView(addMonths(view, dir));
    let f = addMonths(focus, dir);
    if ((min && f < min) || (max && f > max)) f = focus;
    setFocusRaw(f);
  }
  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    const wk = p.weekStart || 0, dow = (focus.getDay() - wk + 7) % 7;
    let d: Date | null = null;
    if (steps[e.key] !== undefined) d = addDays(focus, steps[e.key]);
    else if (e.key === 'PageUp') d = addMonths(focus, -1);
    else if (e.key === 'PageDown') d = addMonths(focus, 1);
    else if (e.key === 'Home') d = addDays(focus, -dow);
    else if (e.key === 'End') d = addDays(focus, 6 - dow);
    if (d && e.target instanceof Element && e.target.classList.contains('gds-day')) { e.preventDefault(); setFocus(d); }
  }

  const shown = anchor ? (hover || focus) : null;
  let lo = start, hi = end;
  if (anchor && shown) { lo = shown < anchor ? shown : anchor; hi = shown < anchor ? anchor : shown; }
  const label = start && end ? t('dateRange.to', { start: fmt.format(start), end: fmt.format(end) }) : null;
  const panels = [view];
  if (wide) panels.push(addMonths(dateRangeFirst(view), 1));

  const trigger = pickerTrigger(p, id, st, h('span', { className: label ? 'gds-value gds-tnum' : 'gds-placeholder' }, label || p.placeholder || t('dateRange.placeholder')), 'calendar', function () { commit(null); });
  const pop = st.open && h('div', { id: id + '-pop', className: 'gds-pop gds-pop--fit gds-drp', role: 'dialog', onKeyDown: onKey, ...pickerName(p, id, t('dateRange.label')) },
    presets.length > 0 && h('div', { className: 'gds-drp-presets' },
      presets.map(function (pr) {
        const v = typeof pr.value === 'function' ? pr.value() : pr.value;
        const vs0 = fromISO(v.start), ve = fromISO(v.end);
        const off = (min && (!ve || ve < min)) || (max && vs0 && vs0 > max);
        const on = !!value && value.start === v.start && value.end === v.end;
        return h('button', { key: pr.label, type: 'button', className: 'gds-drp-preset', 'aria-pressed': on, disabled: off, onClick: function () { commit(v); st.close(); } }, pr.label);
      })),
    h('div', { className: 'gds-drp-months', ref: months, onPointerLeave: function () { setHover(null); } },
      panels.map(function (mo, i) {
        return h(InputDateRangeMonth, {
          key: i, month: mo, focus: focus, lo: lo, hi: hi, min: min, max: max,
          locale: locale, weekStart: p.weekStart,
          showPrev: i === 0, showNext: i === panels.length - 1,
          onNav: nav, onPick: pick, onHover: setHover
        });
      })));
  const trail = value != null && !st.frozen ? pickerClear(t('inputPicker.clear'), function () { commit(null); if (st.btn.current) st.btn.current.focus(); }) : null;
  const hidden = p.name ? [
    h('input', { key: 's', type: 'hidden', name: p.name + '.start', value: value ? value.start : '', disabled: p.disabled || undefined }),
    h('input', { key: 'e', type: 'hidden', name: p.name + '.end', value: value ? value.end : '', disabled: p.disabled || undefined })
  ] : null;
  return pickerShell(p, id, st, trigger, pop, trail, hidden);
}, { empty: null, pick: true });
Input.DateRange = InputDateRange;

export { InputDateRange };
