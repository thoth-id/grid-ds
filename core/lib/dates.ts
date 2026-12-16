import { gridFmt } from './i18n'
import type { Translate } from './i18n'
import { pad } from './utils'

export const NOTIFY_KEYS: string[] = ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Home', 'End']

export type DateInput = Date | string | number

export const SCHED_SLOT_PX: Record<number, number> = {
  15: 18,
  30: 28,
  60: 44
}

export const SCHED_MIN = 15

export const NUDGE_KEYS: string[] = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']

export const SCHED_ICON: Record<string, string> = {
  warning: 'schedule',
  danger: 'cancel'
}

export interface SchedEvent {
  allDay?: boolean
  end?: Date | string | null
  id: string | number
  resourceId?: unknown
  start: Date | string
  status?: string
  tone?: string
}

export interface SchedItem<E extends SchedEvent = SchedEvent> {
  allDay: boolean
  e: Date
  ev: E
  id: string
  rid: E['resourceId']
  s: Date
}

export interface SchedCol {
  date: Date
  key: string
  rid?: unknown
}

export interface SchedSeg<E extends SchedEvent = SchedEvent> {
  bot: boolean
  col?: number
  cols?: number
  e: number
  it: SchedItem<E>
  s: number
}

const DATES_SHORT_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short'
}

const DATES_SHORT_YEAR_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  year: 'numeric'
}

const DATES_LONG_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'long'
}

const DATES_LONG_YEAR_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'long',
  year: 'numeric'
}

function getDateRangePreset(
  label: string,
  start: Date,
  end: Date
): { label: string; value: { start: string; end: string } } {
  return {
    label,
    value: {
      start: toISO(start),
      end: toISO(end)
    }
  }
}

function getNotifySpan(sign: number, seconds: number, divisor: number): number {
  return sign * Math.max(1, Math.floor(seconds / divisor))
}

function getNotifyLabel(date: Date, now: Date, locale: string | undefined, t: Translate): string {
  if (sameDay(date, now)) {
    return t('notify.today', 'Today')
  }

  if (sameDay(date, addDays(now, -1))) {
    return t('notify.yesterday', 'Yesterday')
  }

  const isSameYear = date.getFullYear() === now.getFullYear()

  return date.toLocaleDateString(locale, isSameYear ? DATES_LONG_FORMAT : DATES_LONG_YEAR_FORMAT)
}

function getSchedPercent(minutes: number, from: number, to: number): number {
  return Math.max(0, Math.min(100, (minutes - from) / (to - from) * 100))
}

function schedWall(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes())
}

// The last day an event touches: one that ends at midnight sharp does not reach the next day.
function schedLast(item: SchedItem): Date {
  const day = schedDay(item.e)
  const isMidnightEnd = !item.allDay && item.e > item.s && item.e.getTime() === day.getTime()

  return isMidnightEnd ? addDays(day, -1) : day
}

export function chatTime(date: Date, locale?: string): string {
  return date.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function dateRangeIndex(date: Date): number {
  return date.getFullYear() * 12 + date.getMonth()
}

export function dateRangeFirst(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function dateRangePresets(t: Translate): { label: string; value: { start: string; end: string } }[] {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const lastWeek = addDays(today, -6)
  const lastMonthDays = addDays(today, -29)
  const monthStart = dateRangeFirst(today)
  const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0)
  const previousStart = new Date(today.getFullYear(), today.getMonth() - 1, 1)
  const previousEnd = new Date(today.getFullYear(), today.getMonth(), 0)

  return [
    getDateRangePreset(t('dateRange.today'), today, today),
    getDateRangePreset(t('dateRange.last7'), lastWeek, today),
    getDateRangePreset(t('dateRange.last30'), lastMonthDays, today),
    getDateRangePreset(t('dateRange.thisMonth'), monthStart, monthEnd),
    getDateRangePreset(t('dateRange.lastMonth'), previousStart, previousEnd)
  ]
}

export function timeMinutes(text?: string | null): number | null {
  const match = /^(\d\d):(\d\d)$/.exec(text || '')

  if (!match) {
    return null
  }

  return +match[1] * 60 + +match[2]
}

export function schedCount(t: Translate, count: number): string {
  if (count === 1) {
    return t('schedule.events.one', '1 event')
  }

  const template = t('schedule.events', '{n} events')

  return gridFmt(template, { n: count })
}

export function notifyDate(value?: DateInput | null): Date | null {
  if (value == null) {
    return null
  }

  const date = value instanceof Date ? value : new Date(value)

  return isNaN(date.getTime()) ? null : date
}

export function notifyAgo(date: Date, now: Date, locale?: string): string {
  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  const seconds = (date.getTime() - now.getTime()) / 1000
  const distance = Math.abs(seconds)
  const sign = seconds < 0 ? -1 : 1

  if (distance < 45) {
    return formatter.format(0, 'second')
  }

  if (distance < 3600) {
    return formatter.format(getNotifySpan(sign, distance, 60), 'minute')
  }

  if (distance < 86400) {
    return formatter.format(getNotifySpan(sign, distance, 3600), 'hour')
  }

  if (distance < 7 * 86400) {
    return formatter.format(getNotifySpan(sign, distance, 86400), 'day')
  }

  const isSameYear = date.getFullYear() === now.getFullYear()

  return date.toLocaleDateString(locale, isSameYear ? DATES_SHORT_FORMAT : DATES_SHORT_YEAR_FORMAT)
}

export function notifyGroups<I extends { time?: DateInput | null }>(
  items: I[],
  now: Date,
  locale: string | undefined,
  t: Translate
): { key: string; label: string; items: I[] }[] {
  const groups: { key: string; label: string; items: I[] }[] = []

  for (const item of items) {
    const date = notifyDate(item.time)
    const key = date ? toISO(date) : ''
    let last = groups[groups.length - 1]

    if (!last || last.key !== key) {
      const label = date ? getNotifyLabel(date, now, locale, t) : ''

      last = {
        key,
        label,
        items: []
      }
      groups.push(last)
    }

    last.items.push(item)
  }

  return groups
}

// Dates come in as Date or 'YYYY-MM-DD' / 'YYYY-MM-DDTHH:mm' (local time) and go out as 'YYYY-MM-DDTHH:mm'.
export function schedDate(value?: Date | string | null): Date | null {
  if (!value) {
    return null
  }

  if (value instanceof Date) {
    return new Date(value.getTime())
  }

  const match = /^(\d{4})-(\d\d)-(\d\d)(?:[T ](\d\d):(\d\d))?/.exec(value)

  if (!match) {
    return null
  }

  return new Date(+match[1], +match[2] - 1, +match[3], +(match[4] || 0), +(match[5] || 0))
}

export function schedStr(date: Date): string {
  return toISO(date) + 'T' + pad(date.getHours()) + ':' + pad(date.getMinutes())
}

export function schedDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function schedAt(day: Date, minutes: number): Date {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, minutes)
}

// Wall-clock minutes, so a day with a DST change still has 24h on the clock.
export function schedDiff(a: Date, b: Date): number {
  return Math.round((schedWall(a) - schedWall(b)) / 60000)
}

export function schedMin(date: Date, day: Date): number {
  const dayStart = Date.UTC(day.getFullYear(), day.getMonth(), day.getDate())

  return Math.round((schedWall(date) - dayStart) / 60000)
}

export function schedAdd(date: Date, minutes: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes() + minutes)
}

export function schedKey(id: string, col: { key: string }): string {
  return id + '@' + col.key
}

export function schedNorm<E extends SchedEvent>(events?: E[] | null): SchedItem<E>[] {
  const items: SchedItem<E>[] = []

  for (const event of events || []) {
    const start = schedDate(event.start)
    const end = schedDate(event.end) || start

    if (start && end) {
      items.push({
        ev: event,
        id: String(event.id),
        s: start,
        e: end < start ? start : end,
        allDay: Boolean(event.allDay),
        rid: event.resourceId
      })
    }
  }

  return items
}

export function schedCmp(a: SchedItem, b: SchedItem): number {
  const byAllDay = Number(b.allDay) - Number(a.allDay)
  const byStart = a.s.getTime() - b.s.getTime()
  const byEnd = a.e.getTime() - b.e.getTime()

  return byAllDay || byStart || byEnd
}

export function schedOn(item: SchedItem, day: Date): boolean {
  const isAfterStart = schedDay(item.s) <= day
  const isBeforeEnd = day <= schedLast(item)

  return isAfterStart && isBeforeEnd
}

export function schedStatus(t: Translate, event: { tone?: string; status?: string }, isNeutral?: boolean): string {
  const tone = event.tone || 'neutral'

  if (event.status) {
    return event.status
  }

  if (tone === 'warning') {
    return t('schedule.pending', 'Pending')
  }

  if (tone === 'danger') {
    return t('schedule.cancelled', 'Cancelled')
  }

  return isNeutral ? t('schedule.confirmed', 'Confirmed') : ''
}

export function schedRange(formatter: Intl.DateTimeFormat, item: SchedItem): string {
  if (item.allDay) {
    return ''
  }

  if (item.e > item.s) {
    return formatter.format(item.s) + ' - ' + formatter.format(item.e)
  }

  return formatter.format(item.s)
}

// Splits events that overlap in time into side-by-side columns. Sets col and cols on each segment.
export function schedLayout(segs: { s: number; e: number; col?: number; cols?: number }[]): void {
  const sorted = segs.slice().sort((a, b) => a.s - b.s || b.e - a.e)
  let cluster: typeof segs = []
  let ends: number[] = []
  let clusterEnd = 0

  function flush(): void {
    for (const seg of cluster) {
      seg.cols = ends.length
    }

    cluster = []
    ends = []
  }

  for (const seg of sorted) {
    if (cluster.length && seg.s >= clusterEnd) {
      flush()
    }

    let column = 0

    while (column < ends.length && ends[column] > seg.s) {
      column++
    }

    ends[column] = seg.e
    seg.col = column
    cluster.push(seg)
    clusterEnd = cluster.length === 1 ? seg.e : Math.max(clusterEnd, seg.e)
  }

  flush()
}

// Timed events of one column as minutes inside the visible range [r0, r1].
export function schedSegs<E extends SchedEvent>(
  items: SchedItem<E>[],
  col: SchedCol,
  r0: number,
  r1: number
): SchedSeg<E>[] {
  const segs: SchedSeg<E>[] = []

  for (const item of items) {
    const isOtherResource = col.rid !== undefined && item.rid !== col.rid

    if (item.allDay || isOtherResource) {
      continue
    }

    const start = schedMin(item.s, col.date)
    const end = Math.max(schedMin(item.e, col.date), start + SCHED_MIN)

    if (end <= r0 || start >= r1) {
      continue
    }

    segs.push({
      it: item,
      s: Math.max(start, r0),
      e: Math.min(end, r1),
      bot: end > r1
    })
  }

  return segs
}

export function schedOff(
  col: { date: Date },
  options: { workDays?: number[] | null; workStart?: number | null; workEnd?: number | null },
  r0: number,
  r1: number
): [number, number][] {
  const {
    workDays,
    workEnd,
    workStart
  } = options
  const ranges: [number, number][] = []

  if (workDays && workDays.indexOf(col.date.getDay()) < 0) {
    return [[0, 100]]
  }

  if (workStart != null && workStart * 60 > r0) {
    ranges.push([0, getSchedPercent(workStart * 60, r0, r1)])
  }

  if (workEnd != null && workEnd * 60 < r1) {
    ranges.push([getSchedPercent(workEnd * 60, r0, r1), 100])
  }

  return ranges
}

export function toISO(date: Date): string {
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate())
}

export function fromISO(text?: string | null): Date | null {
  if (!text) {
    return null
  }

  const parts = text.split('-')

  return new Date(+parts[0], +parts[1] - 1, +parts[2])
}

export function sameDay(a?: Date | null, b?: Date | null): boolean {
  if (!a || !b) {
    return false
  }

  const isSameYear = a.getFullYear() === b.getFullYear()
  const isSameMonth = a.getMonth() === b.getMonth()
  const isSameDate = a.getDate() === b.getDate()

  return isSameYear && isSameMonth && isSameDate
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

export function addMonths(date: Date, months: number): Date {
  const first = new Date(date.getFullYear(), date.getMonth() + months, 1)
  const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()

  return new Date(first.getFullYear(), first.getMonth(), Math.min(date.getDate(), lastDay))
}
