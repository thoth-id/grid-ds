import {
  audioClamp,
  audioDb,
  audioFromFrac,
  audioKey,
  audioSnap,
  audioStops,
  audioToFrac
} from '../../../../core/src/audio'
import { cx } from '../../../../core/src/utils'
import { Meter } from '../Meter/Meter'
import type { MeterProps, MeterValue } from '../Meter/Meter'
import { useControlled } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { h, useRef } from '../../shared/react'
import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement,
  ReactNode
} from 'react'

type FaderVars = CSSProperties & Record<`--${string}`, string | number>

type FaderMeterOmittedKey =
  | 'length'
  | 'orientation'
  | 'value'

type FaderMeterOptions = Omit<MeterProps, FaderMeterOmittedKey>

export interface FaderProps {
  className?: string
  defaultValue?: number
  disabled?: boolean
  format?: (value: number) => ReactNode
  id?: string
  label?: string
  length?: number
  max?: number
  meter?: MeterValue
  meterProps?: Partial<FaderMeterOptions>
  min?: number
  orientation?: 'vertical' | 'horizontal'
  showValue?: boolean
  step?: number
  ticks?: number[]
  unit?: 'db' | 'percent'
  value?: number
  onValueChange?: (value: number) => void
}

interface FaderDrag {
  at: number
  fraction: number
}

const FADER_PERCENT_TICKS = [0, 25, 50, 75, 100]

const FADER_DB_TICKS = [0, -6, -12, -24, -40]

function getFaderTickLabel(
  tick: number,
  min: number,
  isPercent: boolean
): string {
  if (isPercent) {
    return `${tick}%`
  }

  if (tick <= min) {
    return '-inf'
  }

  if (tick > 0) {
    return `+${tick}`
  }

  return String(tick)
}

function Fader(props: FaderProps): ReactElement {
  const {
    className,
    defaultValue,
    disabled,
    format,
    id,
    label,
    length,
    max: maxProp,
    meter: meterValue,
    meterProps,
    min: minProp,
    orientation,
    showValue: showValueProp,
    step: stepProp,
    ticks,
    unit,
    value: valueProp,
    onValueChange
  } = props
  const shouldShowValue = showValueProp !== false
  const t = useT()
  const isVertical = orientation !== 'horizontal'
  const isPercent = unit === 'percent'
  const defaultMin = isPercent ? 0 : -60
  const defaultMax = isPercent ? 100 : 6
  const defaultStep = isPercent ? 1 : 0.5
  const defaultLength = isVertical ? 200 : 240
  const min = minProp ?? defaultMin
  const max = maxProp ?? defaultMax
  const step = stepProp || defaultStep
  const initial = defaultValue ?? audioClamp(0, min, max)
  const [value, setValue] = useControlled(valueProp, initial)
  const dragRef = useRef<FaderDrag | null>(null)
  const defaultTicks = isPercent ? FADER_PERCENT_TICKS : FADER_DB_TICKS
  const stops = audioStops(min, max, ticks || defaultTicks)
  const trackLength = length || defaultLength
  const fraction = audioToFrac(value, stops)
  const bodyStyle: FaderVars = { '--gds-len': `${trackLength}px` }
  const trackStyle: FaderVars = { '--gds-p': `${fraction * 100}%` }

  function formatValue(next: number): ReactNode {
    if (format) {
      return format(next)
    }

    if (isPercent) {
      return `${next}%`
    }

    return audioDb(next, min)
  }

  const formatted = formatValue(value)

  function commit(next: number): void {
    const snapped = audioSnap(next, min, max, step)

    if (snapped === value) {
      return
    }

    setValue(snapped)
    onValueChange?.(snapped)
  }

  function getPosition(event: ReactPointerEvent<HTMLDivElement>): number {
    const rect = event.currentTarget.getBoundingClientRect()

    if (isVertical) {
      return 1 - (event.clientY - rect.top) / rect.height
    }

    return (event.clientX - rect.left) / rect.width
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>): void {
    const isNotPrimary = event.button !== 0

    if (disabled || isNotPrimary) {
      return
    }

    event.currentTarget.setPointerCapture(event.pointerId)

    const isOnCap = event.target instanceof Element
      && event.target.classList.contains('gds-fader-cap')
    const position = getPosition(event)
    const drag = {
      at: position,
      fraction: isOnCap ? fraction : position
    }

    dragRef.current = drag

    if (!isOnCap) {
      commit(audioFromFrac(drag.fraction, stops))
    }
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>): void {
    const drag = dragRef.current

    if (!drag) {
      return
    }

    const position = getPosition(event)
    const scale = event.shiftKey ? 0.1 : 1

    drag.fraction = audioClamp(
      drag.fraction + (position - drag.at) * scale,
      0,
      1
    )
    drag.at = position
    commit(audioFromFrac(drag.fraction, stops))
  }

  function onPointerEnd(): void {
    dragRef.current = null
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
    if (disabled) {
      return
    }

    const next = audioKey(event, value, min, max, step)

    if (next === null) {
      return
    }

    event.preventDefault()
    commit(next)
  }

  function onDoubleClick(): void {
    if (!disabled) {
      commit(initial)
    }
  }

  function renderTick(tick: number, index: number): ReactElement {
    const tickStyle: FaderVars = { '--gds-p': `${audioToFrac(tick, stops) * 100}%` }
    const isZeroTick = !isPercent && tick === 0

    return h('span', {
      key: index,
      className: cx('gds-fader-tick', isZeroTick && 'is-zero'),
      style: tickStyle
    },
      h('span', null, getFaderTickLabel(tick, min, isPercent)),
      h('i')
    )
  }

  const hasMeter = meterValue !== undefined && meterValue !== null
  const meter = hasMeter && h(Meter, {
    label: t('fader.level', { label: label || t('fader.label') }),
    length: trackLength,
    orientation: isVertical ? 'vertical' : 'horizontal',
    unit: 'db',
    ...meterProps,
    value: meterValue
  })

  return h('div', {
    className: cx(
      'gds-fader',
      isVertical ? 'gds-fader--v' : 'gds-fader--h',
      disabled && 'is-disabled',
      className
    )
  },
    h('div', {
      className: 'gds-fader-body',
      style: bodyStyle
    },
      h('div', {
        'aria-hidden': true,
        className: 'gds-fader-scale'
      },
        stops.map(renderTick)
      ),
      h('div', {
        'aria-disabled': disabled || undefined,
        'aria-label': label || t('fader.volume'),
        'aria-orientation': isVertical ? 'vertical' : 'horizontal',
        'aria-valuemax': max,
        'aria-valuemin': min,
        'aria-valuenow': value,
        'aria-valuetext': String(formatted),
        className: 'gds-fader-track',
        id,
        role: 'slider',
        style: trackStyle,
        tabIndex: disabled ? -1 : 0,
        onDoubleClick,
        onKeyDown,
        onPointerCancel: onPointerEnd,
        onPointerDown,
        onPointerMove,
        onPointerUp: onPointerEnd
      },
        h('span', { className: 'gds-fader-cap' })
      ),
      meter
    ),
    shouldShowValue && h('output', { className: 'gds-fader-val' },
      formatted
    )
  )
}

export { Fader }
