import { gridFmt } from './i18n';
import type { Translate } from './i18n';
import { pad } from './utils';

export function chatTime(d: Date, locale?: string): string { return d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }); }

export function dateRangeIndex(d: Date): number { return d.getFullYear() * 12 + d.getMonth(); }

export function dateRangeFirst(d: Date): Date { return new Date(d.getFullYear(), d.getMonth(), 1); }

export function dateRangePresets(t: Translate): { label: string; value: { start: string; end: string } }[] {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return [
    { label: t('dateRange.today'), value: { start: toISO(today), end: toISO(today) } },
    { label: t('dateRange.last7'), value: { start: toISO(addDays(today, -6)), end: toISO(today) } },
    { label: t('dateRange.last30'), value: { start: toISO(addDays(today, -29)), end: toISO(today) } },
    { label: t('dateRange.thisMonth'), value: { start: toISO(dateRangeFirst(today)), end: toISO(new Date(today.getFullYear(), today.getMonth() + 1, 0)) } },
    { label: t('dateRange.lastMonth'), value: { start: toISO(new Date(today.getFullYear(), today.getMonth() - 1, 1)), end: toISO(new Date(today.getFullYear(), today.getMonth(), 0)) } }
  ];
}

export function timeMinutes(s?: string | null): number | null {
  const m = /^(\d\d):(\d\d)$/.exec(s || '');
  return m ? +m[1] * 60 + +m[2] : null;
}

export function schedCount(t: Translate, n: number): string {
  return n === 1 ? t('schedule.events.one', '1 event') : gridFmt(t('schedule.events', '{n} events'), { n: n });
}

export const NOTIFY_KEYS: string[] = ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Home', 'End'];

export type DateInput = Date | string | number;

export function notifyDate(v?: DateInput | null): Date | null {
  if (v == null) return null;
  const d = v instanceof Date ? v : new Date(v);
  return isNaN(d.getTime()) ? null : d;
}

export function notifyAgo(d: Date, now: Date, locale?: string): string {
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  const s = (d.getTime() - now.getTime()) / 1000, a = Math.abs(s), sign = s < 0 ? -1 : 1;
  function span(div: number): number { return sign * Math.max(1, Math.floor(a / div)); }
  if (a < 45) return rtf.format(0, 'second');
  if (a < 3600) return rtf.format(span(60), 'minute');
  if (a < 86400) return rtf.format(span(3600), 'hour');
  if (a < 7 * 86400) return rtf.format(span(86400), 'day');
  return d.toLocaleDateString(locale, d.getFullYear() === now.getFullYear() ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' });
}

export function notifyGroups<I extends { time?: DateInput | null }>(items: I[], now: Date, locale: string | undefined, t: Translate): { key: string; label: string; items: I[] }[] {
  const groups: { key: string; label: string; items: I[] }[] = [];
  items.forEach((it) => {
    const d = notifyDate(it.time), key = d ? toISO(d) : '';
    let last = groups[groups.length - 1];
    if (!last || last.key !== key) {
      let label = '';
      if (d) {
        label = sameDay(d, now) ? t('notify.today', 'Today')
          : sameDay(d, addDays(now, -1)) ? t('notify.yesterday', 'Yesterday')
          : d.toLocaleDateString(locale, d.getFullYear() === now.getFullYear() ? { day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' });
      }
      last = { key, label, items: [] };
      groups.push(last);
    }
    last.items.push(it);
  });
  return groups;
}

export const SCHED_SLOT_PX: Record<number, number> = { 15: 18, 30: 28, 60: 44 };

export const SCHED_MIN = 15;

export const NUDGE_KEYS: string[] = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

export const SCHED_ICON: Record<string, string> = { warning: 'schedule', danger: 'cancel' };

// Dates come in as Date or 'YYYY-MM-DD' / 'YYYY-MM-DDTHH:mm' (local time) and go out as 'YYYY-MM-DDTHH:mm'.
export function schedDate(v?: Date | string | null): Date | null {
  if (!v) return null;
  if (v instanceof Date) return new Date(v.getTime());
  const m = /^(\d{4})-(\d\d)-(\d\d)(?:[T ](\d\d):(\d\d))?/.exec(v);
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : null;
}

export function schedStr(d: Date): string { return toISO(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }

export function schedDay(d: Date): Date { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }

export function schedAt(day: Date, min: number): Date { return new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, min); }

function schedWall(d: Date): number { return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()); }

// Wall-clock minutes, so a day with a DST change still has 24h on the clock.
export function schedDiff(a: Date, b: Date): number { return Math.round((schedWall(a) - schedWall(b)) / 60000); }

export function schedMin(d: Date, day: Date): number { return Math.round((schedWall(d) - Date.UTC(day.getFullYear(), day.getMonth(), day.getDate())) / 60000); }

export function schedAdd(d: Date, min: number): Date { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes() + min); }

export function schedKey(id: string, col: { key: string }): string { return id + '@' + col.key; }

export interface SchedEvent {
  id: string | number;
  start: Date | string;
  end?: Date | string | null;
  allDay?: boolean;
  resourceId?: unknown;
  tone?: string;
  status?: string;
}

export interface SchedItem<E extends SchedEvent = SchedEvent> { ev: E; id: string; s: Date; e: Date; allDay: boolean; rid: E['resourceId'] }

export interface SchedCol { key: string; date: Date; rid?: unknown }

export interface SchedSeg<E extends SchedEvent = SchedEvent> { it: SchedItem<E>; s: number; e: number; bot: boolean; col?: number; cols?: number }

export function schedNorm<E extends SchedEvent>(events?: E[] | null): SchedItem<E>[] {
  return (events || []).map((ev) => {
    const s = schedDate(ev.start), e = schedDate(ev.end) || s;
    return s && e && { ev, id: String(ev.id), s, e: e < s ? s : e, allDay: !!ev.allDay, rid: ev.resourceId };
  }).filter((x): x is SchedItem<E> => !!x);
}

export function schedCmp(a: SchedItem, b: SchedItem): number { return (+b.allDay) - (+a.allDay) || a.s.getTime() - b.s.getTime() || a.e.getTime() - b.e.getTime(); }

// The last day an event touches: one that ends at midnight sharp does not reach the next day.
function schedLast(it: SchedItem): Date {
  const d = schedDay(it.e);
  return !it.allDay && it.e > it.s && it.e.getTime() === d.getTime() ? addDays(d, -1) : d;
}

export function schedOn(it: SchedItem, day: Date): boolean { return schedDay(it.s) <= day && day <= schedLast(it); }

export function schedStatus(t: Translate, ev: { tone?: string; status?: string }, neutral?: boolean): string {
  const tone = ev.tone || 'neutral';
  if (ev.status) return ev.status;
  if (tone === 'warning') return t('schedule.pending', 'Pending');
  if (tone === 'danger') return t('schedule.cancelled', 'Cancelled');
  return neutral ? t('schedule.confirmed', 'Confirmed') : '';
}

export function schedRange(tf: Intl.DateTimeFormat, it: SchedItem): string {
  if (it.allDay) return '';
  return it.e > it.s ? tf.format(it.s) + ' - ' + tf.format(it.e) : tf.format(it.s);
}

// Splits events that overlap in time into side-by-side columns. Sets col and cols on each segment.
export function schedLayout(segs: { s: number; e: number; col?: number; cols?: number }[]): void {
  const list = segs.slice().sort((a, b) => a.s - b.s || b.e - a.e);
  let cluster: typeof segs = [], ends: number[] = [], clusterEnd = 0;
  function flush(): void {
    cluster.forEach((x) => { x.cols = ends.length; });
    cluster = [];
    ends = [];
  }
  list.forEach((x) => {
    if (cluster.length && x.s >= clusterEnd) flush();
    let c = 0;
    while (c < ends.length && ends[c] > x.s) c++;
    ends[c] = x.e;
    x.col = c;
    cluster.push(x);
    clusterEnd = cluster.length === 1 ? x.e : Math.max(clusterEnd, x.e);
  });
  flush();
}

// Timed events of one column as minutes inside the visible range [r0, r1].
export function schedSegs<E extends SchedEvent>(items: SchedItem<E>[], col: SchedCol, r0: number, r1: number): SchedSeg<E>[] {
  const out: SchedSeg<E>[] = [];
  items.forEach((it) => {
    if (it.allDay || (col.rid !== undefined && it.rid !== col.rid)) return;
    const s = schedMin(it.s, col.date), e = Math.max(schedMin(it.e, col.date), s + SCHED_MIN);
    if (e <= r0 || s >= r1) return;
    out.push({ it, s: Math.max(s, r0), e: Math.min(e, r1), bot: e > r1 });
  });
  return out;
}

export function schedOff(col: { date: Date }, p: { workDays?: number[] | null; workStart?: number | null; workEnd?: number | null }, r0: number, r1: number): [number, number][] {
  const out: [number, number][] = [];
  function pct(m: number): number { return Math.max(0, Math.min(100, (m - r0) / (r1 - r0) * 100)); }
  if (p.workDays && p.workDays.indexOf(col.date.getDay()) < 0) return [[0, 100]];
  if (p.workStart != null && p.workStart * 60 > r0) out.push([0, pct(p.workStart * 60)]);
  if (p.workEnd != null && p.workEnd * 60 < r1) out.push([pct(p.workEnd * 60), 100]);
  return out;
}

export function toISO(d: Date): string { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

export function fromISO(s?: string | null): Date | null { if (!s) return null; const a = s.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); }

export function sameDay(a?: Date | null, b?: Date | null): boolean { return !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }

export function addDays(d: Date, n: number): Date { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }

export function addMonths(d: Date, n: number): Date {
  const x = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate();
  return new Date(x.getFullYear(), x.getMonth(), Math.min(d.getDate(), last));
}
