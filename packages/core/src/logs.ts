export type LogTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

export type LogFilter = 'all' | 'warning' | 'danger'

export const LOG_FILTERS: LogFilter[] = ['all', 'warning', 'danger']

const LOG_RANK: Record<LogTone, number> = {
  neutral: 0,
  info: 0,
  success: 0,
  warning: 1,
  danger: 2
}

const LOG_MIN_RANK: Record<LogFilter, number> = {
  all: 0,
  warning: 1,
  danger: 2
}

export function toLogFilter(value: string): LogFilter {
  const found = LOG_FILTERS.find((filter) => filter === value)

  return found ?? 'all'
}

// "warning" keeps warnings and errors, "danger" keeps errors only.
export function filterLogEntries<E extends { tone?: LogTone }>(entries: E[], filter: LogFilter): E[] {
  const minimum = LOG_MIN_RANK[filter]

  if (minimum === 0) {
    return entries
  }

  return entries.filter((entry) => LOG_RANK[entry.tone ?? 'neutral'] >= minimum)
}

// Strings show as written; numbers and dates become HH:MM:SS in 24 hours.
export function formatLogTime(time: string | number | Date, locale?: string): string {
  if (typeof time === 'string') {
    return time
  }

  const date = new Date(time)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return date.toLocaleTimeString(locale, {
    hour: '2-digit',
    hourCycle: 'h23',
    minute: '2-digit',
    second: '2-digit'
  })
}
