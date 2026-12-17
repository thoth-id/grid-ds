import type { Translate } from '../../../../core/src/i18n'
import { filterLogEntries, formatLogTime, toLogFilter } from '../../../../core/src/logs'
import type { LogFilter } from '../../../../core/src/logs'
import { cx } from '../../../../core/src/utils'
import { SegmentedControl } from '../SegmentedControl/SegmentedControl'
import type { RowId } from '../Table/Table'
import { useControlled, useIsoLayoutEffect } from '../../shared/hooks'
import { Icon } from '../../shared/icon'
import { useLocale, useT } from '../../shared/i18n'
import { h, useEffect, useRef, useState } from '../../shared/react'
import type { Tone } from '../../shared/types'
import type { CSSProperties, ReactElement, UIEvent } from 'react'

export type LogViewFilter = LogFilter

export interface LogEntry {
  id: RowId
  /** Label of the level column, such as `warn` or `ERROR`. Defaults to a word for the tone; `neutral` shows nothing. */
  level?: string
  /** Shown as monospace text that wraps. */
  text: string
  /** A string shows as written; a number or Date shows as HH:MM:SS (24 hours). */
  time?: string | number | Date
  /** `warning` and `danger` also tint the row. Default `neutral`. */
  tone?: Tone
}

export interface LogViewProps {
  className?: string
  defaultFilter?: LogViewFilter
  entries: LogEntry[]
  filter?: LogViewFilter
  /** Sticks to the newest line unless the reader scrolled up. Default true. */
  follow?: boolean
  /** Height of the whole view. Default 320px. */
  height?: number | string
  /** Accessible name. Default "Log". */
  label?: string
  locale?: string
  /** Shows the level filter above the log. */
  showFilter?: boolean
  /** Default: true when any entry has a time. */
  showTime?: boolean
  onFilterChange?: (filter: LogViewFilter) => void
}

const LOG_VIEW_NEAR_PX = 4

function getLogViewLevel(entry: LogEntry, t: Translate): string {
  if (entry.level !== undefined) {
    return entry.level
  }

  switch (entry.tone) {
    case 'info':
      return t('logView.level.info')
    case 'success':
      return t('logView.level.success')
    case 'warning':
      return t('logView.level.warning')
    case 'danger':
      return t('logView.level.danger')
    default:
      return ''
  }
}

function LogView(props: LogViewProps): ReactElement {
  const {
    className,
    defaultFilter,
    entries: entriesProp,
    filter: filterProp,
    follow = true,
    height,
    label,
    locale: localeProp,
    showFilter,
    showTime: showTimeProp,
    onFilterChange
  } = props
  const entries = entriesProp || []
  const t = useT()
  const locale = useLocale(localeProp)
  const [filter, setFilter] = useControlled<LogViewFilter>(filterProp, defaultFilter || 'all')
  // Ids on screen when the reader scrolled up. A set, not the last id, so trimmed lines still count right.
  const [seen, setSeen] = useState<ReadonlySet<RowId> | null>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const pinnedRef = useRef(true)
  const visibleRef = useRef<LogEntry[]>([])
  const visible = filterLogEntries(entries, filter)
  const lastId = visible.length ? visible[visible.length - 1].id : null
  const unseen = seen ? visible.filter((entry) => !seen.has(entry.id)).length : 0
  const hasButton = follow && unseen > 0
  const showTime = showTimeProp ?? entries.some((entry) => entry.time !== undefined)
  const levels = visible.map((entry) => getLogViewLevel(entry, t))
  const showLevel = levels.some(Boolean)

  visibleRef.current = visible

  function scrollToEnd(): void {
    const element = boxRef.current

    if (element && element.clientHeight > 0) {
      element.scrollTop = element.scrollHeight
    }
  }

  useIsoLayoutEffect(() => {
    if (follow && pinnedRef.current) {
      scrollToEnd()
    }
  }, [visible.length, lastId, follow])

  useIsoLayoutEffect(() => {
    pinnedRef.current = true
    setSeen(null)

    if (follow) {
      scrollToEnd()
    }
  }, [filter])

  // Chrome resets scrollTop while the log is hidden, so pin again when its size comes back.
  useEffect(() => {
    const element = boxRef.current

    if (!element || typeof ResizeObserver === 'undefined') {
      return undefined
    }

    const observer = new ResizeObserver(() => {
      if (follow && pinnedRef.current) {
        scrollToEnd()
      }
    })

    observer.observe(element)

    return () => observer.disconnect()
  }, [follow])

  function onScroll(event: UIEvent<HTMLDivElement>): void {
    const element = event.currentTarget

    if (element.clientHeight === 0) {
      return
    }

    const distance = element.scrollHeight - element.scrollTop - element.clientHeight
    const isAtEnd = distance < LOG_VIEW_NEAR_PX

    pinnedRef.current = isAtEnd
    setSeen((previous) => {
      if (isAtEnd) {
        return null
      }

      return previous ?? new Set(visibleRef.current.map((entry) => entry.id))
    })
  }

  function onGoToEnd(): void {
    pinnedRef.current = true
    setSeen(null)
    scrollToEnd()
    boxRef.current?.focus()
  }

  function pickFilter(value: string): void {
    const next = toLogFilter(value)

    setFilter(next)
    onFilterChange?.(next)
  }

  function renderEntry(entry: LogEntry, index: number): ReactElement {
    const tone = entry.tone || 'neutral'
    const cells: ReactElement[] = []

    if (showTime) {
      cells.push(h('span', {
        key: 'time',
        className: 'gds-logview-time'
      },
        entry.time === undefined ? '' : formatLogTime(entry.time, locale)
      ))
    }

    if (showLevel) {
      cells.push(h('span', {
        key: 'level',
        className: 'gds-logview-level'
      },
        levels[index]
      ))
    }

    cells.push(h('span', {
      key: 'text',
      className: 'gds-logview-text'
    },
      entry.text
    ))

    return h('div', {
      key: entry.id,
      className: cx('gds-logview-row', 'gds-logview-row--' + tone)
    },
      cells
    )
  }

  const columns: string[] = []

  if (showTime) {
    columns.push('max-content')
  }

  if (showLevel) {
    columns.push('max-content')
  }

  columns.push('minmax(0,1fr)')

  const headerCells: ReactElement[] = []

  if (showTime) {
    headerCells.push(h('span', { key: 'time' }, t('logView.time')))
  }

  if (showLevel) {
    headerCells.push(h('span', { key: 'level' }, t('logView.level')))
  }

  headerCells.push(h('span', { key: 'text' }, t('logView.message')))

  const filterItems = [
    { value: 'all', label: t('logView.filter.all') },
    { value: 'warning', label: t('logView.filter.warning') },
    { value: 'danger', label: t('logView.filter.danger') }
  ]

  const style: CSSProperties = {
    gridTemplateColumns: columns.join(' ')
  }

  const boxStyle = height === undefined ? undefined : { height }

  return h('div', {
    className: cx('gds-logview', className),
    style: boxStyle
  },
    showFilter && h('div', { className: 'gds-logview-bar' },
      h(SegmentedControl, {
        items: filterItems,
        label: t('logView.filter'),
        value: filter,
        onValueChange: pickFilter
      })
    ),
    h('div', { className: 'gds-logview-body' },
      h('div', {
        ref: boxRef,
        'aria-label': label || t('logView.label'),
        'aria-live': 'off',
        className: 'gds-logview-list gds-scroll',
        role: 'log',
        style,
        tabIndex: 0,
        onScroll
      },
        h('div', {
          'aria-hidden': true,
          className: 'gds-logview-head'
        },
          headerCells
        ),
        visible.map(renderEntry),
        !visible.length && h('div', { className: 'gds-logview-empty' }, t('logView.empty'))
      ),
      hasButton && h('button', {
        className: 'gds-logview-jump',
        type: 'button',
        onClick: onGoToEnd
      },
        h(Icon, { name: 'arrow_downward' }),
        t('logView.newEntries', { n: unseen })
      )
    )
  )
}

export { LogView }
