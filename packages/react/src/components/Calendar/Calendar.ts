import { addDays, addMonths, fromISO, sameDay, toISO } from '../../../../core/src/dates'
import type { IconName } from '../../../../core/src/icons'
import { cx } from '../../../../core/src/utils'
import { useControlled } from '../../shared/hooks'
import { useLocale, useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { h, useEffect, useRef, useState } from '../../shared/react'
import type { KeyboardEvent as ReactKeyboardEvent, ReactElement } from 'react'

export type CalendarWeekStart =
  | 0
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6

export interface CalendarProps {
  className?: string
  defaultValue?: string
  /** Defaults to the GridProvider locale. */
  locale?: string
  max?: string
  min?: string
  value?: string
  weekStart?: CalendarWeekStart
  onValueChange?: (value: string) => void
}

/** The month grid: the day in focus and the selected day are kept by the caller. */
export interface CalendarGridProps {
  autoFocus?: boolean
  focus: Date
  locale?: string
  max?: Date | null
  min?: Date | null
  setFocus: (date: Date) => void
  value?: Date | null
  weekStart?: number
  onClose: () => void
  onSelect: (date: Date) => void
}

const CALENDAR_DAYS = 42

const CALENDAR_STEPS: Record<string, number> = {
  ArrowDown: 7,
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7
}

function getCalendarTarget(key: string, focus: Date, weekStart: number): Date | null {
  const step = CALENDAR_STEPS[key]
  const weekday = (focus.getDay() - weekStart + 7) % 7

  if (step !== undefined) {
    return addDays(focus, step)
  }

  if (key === 'PageUp') {
    return addMonths(focus, -1)
  }

  if (key === 'PageDown') {
    return addMonths(focus, 1)
  }

  if (key === 'Home') {
    return addDays(focus, -weekday)
  }

  if (key === 'End') {
    return addDays(focus, 6 - weekday)
  }

  return null
}

function Calendar(props: CalendarGridProps): ReactElement {
  const {
    autoFocus,
    focus,
    locale: localeProp,
    max,
    min,
    setFocus,
    value,
    weekStart: weekStartProp,
    onClose,
    onSelect
  } = props
  const weekStart = weekStartProp || 0
  const t = useT()
  const locale = useLocale(localeProp)
  const gridRef = useRef<HTMLDivElement>(null)
  const year = focus.getFullYear()
  const month = focus.getMonth()
  const first = new Date(year, month, 1)
  const start = addDays(first, -((first.getDay() - weekStart + 7) % 7))
  const days: Date[] = []
  const weekdayFormat = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  const fullFormat = new Intl.DateTimeFormat(locale, { dateStyle: 'full' })
  const titleFormat = new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric'
  })
  const title = titleFormat.format(first)
  const today = new Date()

  for (let index = 0; index < CALENDAR_DAYS; index++) {
    days.push(addDays(start, index))
  }

  useEffect(() => {
    const element = gridRef.current

    if (!element) {
      return
    }

    const isInside = element.contains(document.activeElement)

    if (!autoFocus && !isInside) {
      return
    }

    const button = element.querySelector<HTMLElement>('[tabindex="0"]')

    button?.focus({ preventScroll: true })
  }, [focus.getTime()])

  function isBlocked(date: Date): boolean {
    const isBeforeMin = Boolean(min && date < min)
    const isAfterMax = Boolean(max && date > max)

    return isBeforeMin || isAfterMax
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()

      return
    }

    const target = getCalendarTarget(event.key, focus, weekStart)

    if (target) {
      event.preventDefault()
      setFocus(target)
    }
  }

  function renderNav(label: string, icon: IconName, offset: number): ReactElement {
    function onClick(): void {
      setFocus(addMonths(focus, offset))
    }

    return h('button', {
      'aria-label': label,
      className: 'gds-btn gds-btn--ghost gds-cal-nav',
      type: 'button',
      onClick
    },
      h(Icon, { name: icon })
    )
  }

  function renderWeekday(date: Date, index: number): ReactElement {
    return h('div', {
      key: `w${index}`,
      'aria-hidden': true,
      className: 'gds-cal-wd'
    },
      weekdayFormat.format(date)
    )
  }

  function renderDay(date: Date): ReactElement {
    const isToday = sameDay(date, today)
    const isOutsideMonth = date.getMonth() !== month

    function onClick(): void {
      onSelect(date)
    }

    return h('button', {
      key: toISO(date),
      'aria-current': isToday ? 'date' : undefined,
      'aria-label': fullFormat.format(date),
      'aria-pressed': sameDay(date, value),
      className: cx('gds-day', isOutsideMonth && 'is-out', isToday && 'is-today'),
      disabled: isBlocked(date),
      tabIndex: sameDay(date, focus) ? 0 : -1,
      type: 'button',
      onClick
    },
      date.getDate()
    )
  }

  return h('div', { className: 'gds-cal' },
    h('div', { className: 'gds-cal-head' },
      renderNav(t('calendar.previous'), 'left', -1),
      h('div', {
        'aria-live': 'polite',
        className: 'gds-cal-title'
      },
        title
      ),
      renderNav(t('calendar.next'), 'right', 1)
    ),
    h('div', {
      ref: gridRef,
      className: 'gds-cal-grid',
      onKeyDown
    },
      days.slice(0, 7).map(renderWeekday),
      days.map(renderDay)
    )
  )
}

function CalendarBox(props: CalendarProps): ReactElement {
  const {
    className,
    defaultValue: defaultValueProp,
    locale,
    max,
    min,
    value: controlledValue,
    weekStart,
    onValueChange
  } = props
  const defaultValue = defaultValueProp || ''
  const [value, setValue] = useControlled(controlledValue, defaultValue)
  const selected = fromISO(value)
  const [focus, setFocus] = useState(selected || new Date())
  const minDate = fromISO(min)
  const maxDate = fromISO(max)

  function onClose(): void {}

  function onSelect(date: Date): void {
    const iso = toISO(date)

    setValue(iso)
    setFocus(date)
    onValueChange?.(iso)
  }

  return h('div', { className: cx('gds-cal-box', className) },
    h(Calendar, {
      focus,
      locale,
      max: maxDate,
      min: minDate,
      setFocus,
      value: selected,
      weekStart,
      onClose,
      onSelect
    })
  )
}

export { Calendar, CalendarBox }
