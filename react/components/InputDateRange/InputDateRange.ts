import {
  addDays,
  addMonths,
  dateRangeFirst,
  dateRangeIndex,
  dateRangePresets,
  fromISO,
  sameDay,
  toISO
} from '../../../core/lib/dates'
import { cx } from '../../../core/lib/utils'
import type { CalendarWeekStart } from '../Calendar/Calendar'
import { Input } from '../Input/Input'
import { useControlled } from '../../shared/hooks'
import { useLocale, useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { inputField, inputId } from '../../shared/input'
import type { InputAffixProps, InputBaseProps } from '../../shared/input'
import { pickerClear, pickerName, pickerShell, pickerState, pickerTrigger } from '../../shared/pickers'
import { h, useEffect, useRef, useState } from '../../shared/react'
import type { ForwardedRef, ForwardRefExoticComponent, KeyboardEvent, ReactElement, RefAttributes } from 'react'
import type { IconName } from '../../../core/lib/icons'

export interface DateRange {
  /** ISO date, YYYY-MM-DD */
  end: string
  /** ISO date, YYYY-MM-DD */
  start: string
}

export interface DateRangePreset {
  label: string
  value: DateRange | (() => DateRange)
}

export interface InputDateRangeOwnProps extends InputAffixProps {
  defaultOpen?: boolean
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string
  /** ISO date, YYYY-MM-DD */
  max?: string
  /** ISO date, YYYY-MM-DD */
  min?: string
  /** Quick ranges listed beside the calendars. Pass false to hide them. */
  presets?: DateRangePreset[] | false
  /** 0 = Sunday, 1 = Monday */
  weekStart?: CalendarWeekStart
}

export type InputDateRangeProps = InputBaseProps<DateRange | null, HTMLButtonElement, InputDateRangeOwnProps>

interface InputDateRangeMonthProps {
  focus: Date
  hi: Date | null
  lo: Date | null
  locale?: string
  max: Date | null
  min: Date | null
  month: Date
  showNext: boolean
  showPrev: boolean
  weekStart?: number
  onHover: (date: Date | null) => void
  onNav: (direction: number) => void
  onPick: (date: Date) => void
}

const INPUT_DATE_RANGE_STEPS: Record<string, number> = {
  ArrowDown: 7,
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7
}

function isInputDateRangeWide(): boolean {
  if (typeof window === 'undefined') {
    return true
  }

  if (!window.matchMedia) {
    return true
  }

  return window.matchMedia('(min-width: 640px)').matches
}

function isInputDateRangeDayFocused(box: HTMLElement): boolean {
  const active = document.activeElement

  if (!active) {
    return false
  }

  if (!box.contains(active)) {
    return false
  }

  return active.classList.contains('gds-day')
}

function getInputDateRangeTarget(key: string, focus: Date, weekStart: number): Date | null {
  const step = INPUT_DATE_RANGE_STEPS[key]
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

function InputDateRangeMonth(props: InputDateRangeMonthProps): ReactElement {
  const {
    focus,
    hi,
    lo,
    locale,
    max,
    min,
    month,
    showNext,
    showPrev,
    weekStart: weekStartProp,
    onHover,
    onNav,
    onPick
  } = props
  const weekStart = weekStartProp || 0
  const t = useT()
  const monthIndex = month.getMonth()
  const first = new Date(month.getFullYear(), monthIndex, 1)
  const lead = (first.getDay() - weekStart + 7) % 7
  const weekdayFormat = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  const fullFormat = new Intl.DateTimeFormat(locale, { dateStyle: 'full' })
  const titleFormat = new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric'
  })
  const title = titleFormat.format(first)
  const today = new Date()
  const cells: Date[] = []

  for (let index = 0; index < 42; index++) {
    cells.push(addDays(first, index - lead))
  }

  function renderNav(direction: number, label: string, icon: IconName): ReactElement {
    function onClick(): void {
      onNav(direction)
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
    }, weekdayFormat.format(date))
  }

  function renderCell(date: Date): ReactElement {
    if (date.getMonth() !== monthIndex) {
      return h('div', {
        key: toISO(date),
        'aria-hidden': true,
        className: 'gds-drp-pad'
      })
    }

    const isStart = sameDay(date, lo)
    const isEnd = sameDay(date, hi)
    const isAfterLow = lo !== null && date > lo
    const isBeforeHigh = hi !== null && date < hi
    const isInside = isAfterLow && isBeforeHigh
    const isToday = sameDay(date, today)
    const isBeforeMin = Boolean(min && date < min)
    const isAfterMax = Boolean(max && date > max)

    function onClick(): void {
      onPick(date)
    }

    function onPointerEnter(): void {
      onHover(date)
    }

    function onPointerLeave(): void {
      onHover(null)
    }

    return h('button', {
      key: toISO(date),
      'aria-current': isToday ? 'date' : undefined,
      'aria-label': fullFormat.format(date),
      'aria-pressed': isStart || isEnd,
      className: cx('gds-day', isInside && 'is-range', isToday && 'is-today'),
      disabled: isBeforeMin || isAfterMax,
      tabIndex: sameDay(date, focus) ? 0 : -1,
      type: 'button',
      onClick,
      onPointerEnter,
      onPointerLeave
    }, date.getDate())
  }

  const spacer = h('span', {
    'aria-hidden': true,
    className: 'gds-cal-nav'
  })

  return h('div', { className: 'gds-drp-month' },
    h('div', { className: 'gds-cal-head' },
      showPrev ? renderNav(-1, t('calendar.previous'), 'left') : spacer,
      h('div', {
        'aria-live': 'polite',
        className: 'gds-cal-title'
      }, title),
      showNext ? renderNav(1, t('calendar.next'), 'right') : spacer
    ),
    h('div', { className: 'gds-cal-grid' },
      cells.slice(0, 7).map(renderWeekday),
      cells.map(renderCell)
    )
  )
}

function InputDateRangeField(
  props: InputDateRangeProps,
  ref: ForwardedRef<HTMLButtonElement>
): ReactElement {
  const {
    defaultValue = null,
    disabled,
    locale: localeProp,
    locked,
    max,
    min,
    name,
    placeholder,
    presets: presetsProp,
    value: controlledValue,
    weekStart: weekStartProp,
    onValueChange
  } = props
  const weekStart = weekStartProp || 0
  const t = useT()
  const locale = useLocale(localeProp)
  const id = inputId(props)
  const [value, setValue] = useControlled(controlledValue, defaultValue)
  const start = value ? fromISO(value.start) : null
  const end = value ? fromISO(value.end) : null
  const [isWide, setIsWide] = useState(isInputDateRangeWide)
  const [view, setView] = useState(dateRangeFirst(start || new Date()))
  const [focus, setFocusRaw] = useState(start || new Date())
  const [anchor, setAnchor] = useState<Date | null>(null)
  const [hover, setHover] = useState<Date | null>(null)
  const monthsRef = useRef<HTMLDivElement>(null)
  const state = pickerState(props, ref, onShow, onShut)
  const minDate = fromISO(min)
  const maxDate = fromISO(max)
  const span = isWide ? 1 : 0
  const format = new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })

  useEffect(() => {
    if (!window.matchMedia) {
      return
    }

    const query = window.matchMedia('(min-width: 640px)')

    function onChange(): void {
      setIsWide(query.matches)
    }

    query.addEventListener('change', onChange)

    return () => {
      query.removeEventListener('change', onChange)
    }
  }, [])

  useEffect(() => {
    const box = monthsRef.current

    if (!state.open || !box) {
      return
    }

    if (!state.user.current && !isInputDateRangeDayFocused(box)) {
      return
    }

    const button = box.querySelector<HTMLElement>('.gds-day[tabindex="0"]')

    button?.focus({ preventScroll: true })
  }, [focus.getTime(), state.open])

  function onShow(): void {
    const next = start || new Date()

    setFocusRaw(next)
    setView(dateRangeFirst(next))
    setAnchor(null)
  }

  function onShut(): void {
    setAnchor(null)
    setHover(null)
  }

  function reveal(date: Date, current: Date): Date {
    const index = dateRangeIndex(date)
    const low = dateRangeIndex(current)

    if (index < low) {
      return dateRangeFirst(date)
    }

    if (index > low + span) {
      return dateRangeFirst(addMonths(date, -span))
    }

    return current
  }

  function getBounded(date: Date): Date {
    let bounded = date

    if (minDate && bounded < minDate) {
      bounded = minDate
    }

    if (maxDate && bounded > maxDate) {
      bounded = maxDate
    }

    return bounded
  }

  function setFocus(date: Date): void {
    const bounded = getBounded(date)

    setFocusRaw(bounded)
    setView(reveal(bounded, view))
  }

  function commit(next: DateRange | null): void {
    if (locked) {
      return
    }

    setValue(next)
    onValueChange?.(next)
  }

  function clear(): void {
    commit(null)
  }

  function onClear(): void {
    clear()
    state.btn.current?.focus()
  }

  function onPick(date: Date): void {
    setFocusRaw(date)

    if (!anchor) {
      setAnchor(date)

      return
    }

    const isForward = anchor < date
    const from = isForward ? anchor : date
    const to = isForward ? date : anchor

    commit({
      start: toISO(from),
      end: toISO(to)
    })
    state.close()
  }

  function onNav(direction: number): void {
    const moved = addMonths(focus, direction)
    const isBeforeMin = Boolean(minDate && moved < minDate)
    const isAfterMax = Boolean(maxDate && moved > maxDate)

    setView(addMonths(view, direction))
    setFocusRaw(isBeforeMin || isAfterMax ? focus : moved)
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    const target = getInputDateRangeTarget(event.key, focus, weekStart)
    const isDay = event.target instanceof Element && event.target.classList.contains('gds-day')

    if (target && isDay) {
      event.preventDefault()
      setFocus(target)
    }
  }

  function onMonthsPointerLeave(): void {
    setHover(null)
  }

  function getPresets(): DateRangePreset[] {
    if (presetsProp === false) {
      return []
    }

    return presetsProp || dateRangePresets(t)
  }

  function getLabel(): string | null {
    if (start && end) {
      return t('dateRange.to', {
        end: format.format(end),
        start: format.format(start)
      })
    }

    return null
  }

  function renderPreset(preset: DateRangePreset): ReactElement {
    const range = typeof preset.value === 'function' ? preset.value() : preset.value
    const presetStart = fromISO(range.start)
    const presetEnd = fromISO(range.end)
    const isBeforeMin = Boolean(minDate && (!presetEnd || presetEnd < minDate))
    const isAfterMax = Boolean(maxDate && presetStart && presetStart > maxDate)
    const isActive = value !== null && value.start === range.start && value.end === range.end

    function onClick(): void {
      commit(range)
      state.close()
    }

    return h('button', {
      key: preset.label,
      'aria-pressed': isActive,
      className: 'gds-drp-preset',
      disabled: isBeforeMin || isAfterMax,
      type: 'button',
      onClick
    }, preset.label)
  }

  function renderTrail(): ReactElement | null {
    if (value === null || value === undefined || state.frozen) {
      return null
    }

    return pickerClear(t('inputPicker.clear'), onClear)
  }

  function renderHidden(): ReactElement[] | null {
    if (!name) {
      return null
    }

    return [
      h('input', {
        key: 's',
        disabled: disabled || undefined,
        name: `${name}.start`,
        type: 'hidden',
        value: value?.start ?? ''
      }),
      h('input', {
        key: 'e',
        disabled: disabled || undefined,
        name: `${name}.end`,
        type: 'hidden',
        value: value?.end ?? ''
      })
    ]
  }

  const shown = anchor ? hover || focus : null
  let lo = start
  let hi = end

  if (anchor && shown) {
    const isBefore = shown < anchor

    lo = isBefore ? shown : anchor
    hi = isBefore ? anchor : shown
  }

  const label = getLabel()
  const panels = [view]

  if (isWide) {
    panels.push(addMonths(dateRangeFirst(view), 1))
  }

  function renderMonth(month: Date, index: number): ReactElement {
    return h(InputDateRangeMonth, {
      key: index,
      focus,
      hi,
      lo,
      locale,
      max: maxDate,
      min: minDate,
      month,
      showNext: index === panels.length - 1,
      showPrev: index === 0,
      weekStart: props.weekStart,
      onHover: setHover,
      onNav,
      onPick
    })
  }

  const presets = getPresets()
  const body = h('span', {
    className: label ? 'gds-value gds-tnum' : 'gds-placeholder'
  }, label || placeholder || t('dateRange.placeholder'))
  const trigger = pickerTrigger(props, id, state, body, 'calendar', clear)
  const popName = pickerName(props, id, t('dateRange.label'))
  const pop = state.open && h('div', {
    ...popName,
    className: 'gds-pop gds-pop--fit gds-drp',
    id: `${id}-pop`,
    role: 'dialog',
    onKeyDown
  },
    presets.length > 0 && h('div', { className: 'gds-drp-presets' },
      presets.map(renderPreset)
    ),
    h('div', {
      ref: monthsRef,
      className: 'gds-drp-months',
      onPointerLeave: onMonthsPointerLeave
    },
      panels.map(renderMonth)
    )
  )

  return pickerShell(props, id, state, trigger, pop, renderTrail(), renderHidden())
}

const InputDateRange: ForwardRefExoticComponent<InputDateRangeProps & RefAttributes<HTMLButtonElement>> =
  inputField<DateRange | null, HTMLButtonElement, InputDateRangeProps>(InputDateRangeField, {
    empty: null,
    pick: true
  })

Input.DateRange = InputDateRange

export { InputDateRange }
