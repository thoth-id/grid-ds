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

export interface ChartsSeriesStyle {
  c: string
  d: string | null
}

export interface ChartsTick {
  label: string
  t: number
}

export interface ChartsTickRange {
  hi: number
  lo: number
  ticks: number[]
}

const CHARTS_SERIES: ChartsSeriesStyle[] = [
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
  success: 'var(--gds-success)',
  warning: 'var(--gds-warning)'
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
  const isForward = key === 'ArrowRight' || key === 'ArrowDown'
  const isBackward = key === 'ArrowLeft' || key === 'ArrowUp'

  if (isForward) {
    return Math.min(count - 1, index + 1)
  }

  if (isBackward) {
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

  const isValidDate = isMonth && isDay

  if (isValidDate) {
    return date.getTime()
  }

  return NaN
}

export function chartsDateTicks(
  low: number,
  high: number,
  max: number,
  locale?: string
): ChartsTick[] {
  const start = new Date(low)
  let ticks: number[] = []
  let plan = CHARTS_PLANS[0]

  if (!isFinite(low) || !isFinite(high)) {
    return []
  }

  for (const current of CHARTS_PLANS) {
    plan = current
    ticks = []

    for (let index = 0; ; index++) {
      const time = getChartsPlanDate(start, plan, index).getTime()

      if (time > high) {
        break
      }

      ticks.push(time)
    }

    if (ticks.length <= max) {
      break
    }
  }

  const options = plan[0] === 'days' ? CHARTS_DAY_FORMAT : CHARTS_MONTH_FORMAT

  return ticks.map((tick) => ({
    t: tick,
    label: new Date(tick).toLocaleDateString(locale, options)
  }))
}

export function chartsStyle(index: number): ChartsSeriesStyle {
  return CHARTS_SERIES[index % CHARTS_SERIES.length]
}

export function chartsFormat(locale?: string): (value: unknown) => string {
  return (value) => Number(value).toLocaleString(locale)
}

export function chartsTicks(low: number, high: number, count: number): ChartsTickRange {
  const top = high === low ? low + 1 : high
  const raw = (top - low) / Math.max(1, count - 1)
  const magnitude = Math.pow(10, Math.floor(Math.log10(raw)))
  let step = magnitude

  for (const factor of CHARTS_STEPS) {
    step = factor * magnitude

    if (step >= raw) {
      break
    }
  }

  const decimals = Math.max(0, -Math.floor(Math.log10(step)) + 1)
  const first = Math.floor(low / step + 1e-9) * step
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
