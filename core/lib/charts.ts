import { addDays, addMonths, fromISO } from './dates'

type ChartsPlan = ['days' | 'months', number]

const CHARTS_PLANS: ChartsPlan[] = [
  ['days', 1],
  ['days', 2],
  ['days', 7],
  ['days', 14],
  ['months', 1],
  ['months', 2],
  ['months', 3],
  ['months', 6],
  ['months', 12],
  ['months', 24],
  ['months', 60]
]

const CHARTS_DAY_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short'
}

const CHARTS_MONTH_FORMAT: Intl.DateTimeFormatOptions = {
  month: 'short',
  year: '2-digit'
}

const CHARTS_SERIES: { c: string; d: string | null }[] = [
  {
    c: 'var(--gds-ink)',
    d: null
  },
  {
    c: 'var(--gds-ink-muted)',
    d: '5 3'
  },
  {
    c: 'var(--gds-ink-subtle)',
    d: '1.5 3'
  }
]

export const CHARTS_TONE = {
  danger: 'var(--gds-danger)',
  warning: 'var(--gds-warning)',
  success: 'var(--gds-success)'
}

const CHARTS_STEPS = [1, 2, 2.5, 5, 10]

function getChartsPlanDate(start: Date, plan: ChartsPlan, index: number): Date {
  const [unit, amount] = plan

  if (unit === 'days') {
    return addDays(start, index * amount)
  }

  return addMonths(start, index * amount)
}

function getChartsNext(key: string, index: number, count: number): number | null {
  if (key === 'ArrowRight' || key === 'ArrowDown') {
    return Math.min(count - 1, index + 1)
  }

  if (key === 'ArrowLeft' || key === 'ArrowUp') {
    return Math.max(0, index - 1)
  }

  if (key === 'Home') {
    return 0
  }

  if (key === 'End') {
    return count - 1
  }

  return null
}

export function chartsPoint(value: number | string): number {
  if (typeof value === 'number') {
    return value
  }

  const text = String(value)

  if (text.length > 10) {
    return new Date(text).getTime()
  }

  const date = fromISO(text)
  const parts = text.split('-')

  if (!date) {
    return NaN
  }

  const isMonth = date.getMonth() === +parts[1] - 1
  const isDay = date.getDate() === +parts[2]

  return isMonth && isDay ? date.getTime() : NaN
}

export function chartsDateTicks(lo: number, hi: number, max: number, locale?: string): { t: number; label: string }[] {
  const start = new Date(lo)
  let ticks: number[] = []
  let plan = CHARTS_PLANS[0]

  if (!isFinite(lo) || !isFinite(hi)) {
    return []
  }

  for (const current of CHARTS_PLANS) {
    plan = current
    ticks = []

    for (let index = 0; ; index++) {
      const time = getChartsPlanDate(start, plan, index).getTime()

      if (time > hi) {
        break
      }

      ticks.push(time)
    }

    if (ticks.length <= max) {
      break
    }
  }

  const options = plan[0] === 'days' ? CHARTS_DAY_FORMAT : CHARTS_MONTH_FORMAT

  return ticks.map((t) => ({
    t,
    label: new Date(t).toLocaleDateString(locale, options)
  }))
}

export function chartsStyle(index: number): { c: string; d: string | null } {
  return CHARTS_SERIES[index % CHARTS_SERIES.length]
}

export function chartsFormat(locale?: string): (value: unknown) => string {
  return (value) => Number(value).toLocaleString(locale)
}

export function chartsTicks(lo: number, hi: number, count: number): { ticks: number[]; lo: number; hi: number } {
  const top = hi === lo ? lo + 1 : hi
  const raw = (top - lo) / Math.max(1, count - 1)
  const magnitude = Math.pow(10, Math.floor(Math.log10(raw)))
  let step = magnitude

  for (const factor of CHARTS_STEPS) {
    step = factor * magnitude

    if (step >= raw) {
      break
    }
  }

  const decimals = Math.max(0, -Math.floor(Math.log10(step)) + 1)
  const first = Math.floor(lo / step + 1e-9) * step
  const last = Math.ceil(top / step - 1e-9) * step
  const ticks: number[] = []

  for (let value = first; value <= last + step / 2; value += step) {
    ticks.push(Number(value.toFixed(decimals)))
  }

  return {
    hi: ticks[ticks.length - 1],
    lo: ticks[0],
    ticks
  }
}

export function chartsKey(
  event: { key: string; preventDefault(): void },
  index: number,
  count: number
): number | null {
  const next = getChartsNext(event.key, index, count)

  if (next !== null) {
    event.preventDefault()
  }

  return next
}
