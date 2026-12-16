import { audioClamp, audioKey, audioSnap } from '../../../../core/src/audio'
import { cx } from '../../../../core/src/utils'
import { useControlled } from '../../shared/hooks'
import { h, useEffect, useRef, useState } from '../../shared/react'
import type { Size } from '../../shared/types'
import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement,
  ReactNode
} from 'react'

export type KnobSize = Size

export interface KnobProps {
  'aria-label'?: string
  bipolar?: boolean
  className?: string
  defaultValue?: number
  disabled?: boolean
  format?: (value: number) => ReactNode
  id?: string
  label?: string
  layout?: 'stack' | 'inline'
  max?: number
  min?: number
  showValue?: boolean
  size?: KnobSize
  step?: number
  value?: number
  onValueChange?: (value: number) => void
}

interface KnobDrag {
  raw: number
  y: number
}

function getKnobPoint(fraction: number, radius: number): [number, number] {
  const angle = (-135 + 270 * fraction) * Math.PI / 180

  return [24 + radius * Math.sin(angle), 24 - radius * Math.cos(angle)]
}

function getKnobArc(first: number, second: number): string | null {
  const low = Math.min(first, second)
  const high = Math.max(first, second)

  if (high - low < 0.002) {
    return null
  }

  const start = getKnobPoint(low, 17)
  const end = getKnobPoint(high, 17)
  const isLargeArc = (high - low) * 270 > 180
  const largeArcFlag = isLargeArc ? 1 : 0

  return 'M' + start[0].toFixed(2) + ' ' + start[1].toFixed(2)
    + 'A17 17 0 ' + largeArcFlag + ' 1 '
    + end[0].toFixed(2) + ' ' + end[1].toFixed(2)
}

function Knob(props: KnobProps): ReactElement {
  const {
    'aria-label': ariaLabel,
    bipolar: bipolarProp,
    className,
    defaultValue,
    disabled: isDisabled = false,
    format,
    id,
    label,
    layout,
    max: maxProp,
    min: minProp,
    showValue: showValueProp,
    size: sizeProp,
    step: stepProp,
    value: valueProp,
    onValueChange
  } = props
  const min = minProp ?? 0
  const max = maxProp ?? 100
  const step = stepProp || 1
  const shouldBeBipolar = Boolean(bipolarProp)
  const shouldShowValue = showValueProp !== false
  const size = sizeProp || 'md'
  const hasNegativeMin = min < 0
  const hasPositiveMax = max > 0
  const isBipolar = shouldBeBipolar && hasNegativeMin && hasPositiveMax
  const fallback = isBipolar ? 0 : min
  const initial = defaultValue ?? fallback
  const [value, setValue] = useControlled(valueProp, initial)
  const [isDragging, setDragging] = useState(false)
  const dialRef = useRef<HTMLDivElement>(null)
  const wheelRef = useRef<((event: WheelEvent) => void) | null>(null)
  const dragRef = useRef<KnobDrag | null>(null)

  function commit(next: number): void {
    const snapped = audioSnap(next, min, max, step)

    if (snapped === value) {
      return
    }

    setValue(snapped)
    onValueChange?.(snapped)
  }

  function onWheelMove(event: WheelEvent): void {
    const isFocused = document.activeElement === dialRef.current

    if (!isFocused || !event.deltaY) {
      return
    }

    const isAtMin = value <= min
    const isAtMax = value >= max
    const isAtEdge = event.deltaY > 0 ? isAtMin : isAtMax

    if (isAtEdge) {
      return
    }

    const direction = event.deltaY < 0 ? 1 : -1
    const multiplier = event.shiftKey ? 1 : 5

    event.preventDefault()
    commit(value + direction * step * multiplier)
  }

  wheelRef.current = onWheelMove

  useEffect(() => {
    const element = dialRef.current

    if (!element) {
      return
    }

    function onWheel(event: WheelEvent): void {
      if (!isDisabled) {
        wheelRef.current?.(event)
      }
    }

    element.addEventListener('wheel', onWheel, { passive: false })

    return () => {
      element.removeEventListener('wheel', onWheel)
    }
  }, [isDisabled])

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>): void {
    const isNotPrimary = event.button !== 0

    if (isDisabled || isNotPrimary) {
      return
    }

    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = {
      raw: value,
      y: event.clientY
    }
    setDragging(true)
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>): void {
    const drag = dragRef.current

    if (!drag) {
      return
    }

    const divisor = event.shiftKey ? 1500 : 150

    drag.raw = audioClamp(
      drag.raw + (drag.y - event.clientY) * (max - min) / divisor,
      min,
      max
    )
    drag.y = event.clientY
    commit(drag.raw)
  }

  function onPointerEnd(): void {
    dragRef.current = null
    setDragging(false)
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
    if (isDisabled) {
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
    if (!isDisabled) {
      commit(initial)
    }
  }

  const fraction = (value - min) / (max - min)
  const center = isBipolar ? -min / (max - min) : 0
  const tip = getKnobPoint(fraction, 14)
  const base = getKnobPoint(fraction, 5)
  const trackArc = getKnobArc(0, 1)
  const activeArc = getKnobArc(center, fraction)
  let shown: ReactNode = String(value)

  if (format) {
    shown = format(value)
  }

  const text = typeof shown === 'string' ? shown : String(value)

  return h('div', {
    className: cx(
      'gds-knob',
      `gds-knob--${size}`,
      layout === 'inline' && 'gds-knob--inline',
      isDisabled && 'is-disabled',
      className
    )
  },
    h('div', {
      ref: dialRef,
      'aria-disabled': isDisabled || undefined,
      'aria-label': ariaLabel || label,
      'aria-valuemax': max,
      'aria-valuemin': min,
      'aria-valuenow': value,
      'aria-valuetext': text,
      className: cx('gds-knob-dial', isDragging && 'is-drag'),
      id,
      role: 'slider',
      tabIndex: isDisabled ? -1 : 0,
      onDoubleClick,
      onKeyDown,
      onPointerCancel: onPointerEnd,
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd
    },
      h('svg', {
        'aria-hidden': true,
        focusable: 'false',
        viewBox: '0 0 48 48'
      },
        h('rect', {
          className: 'gds-knob-body',
          height: 47,
          width: 47,
          x: 0.5,
          y: 0.5
        }),
        h('path', {
          className: 'gds-knob-track',
          d: trackArc ?? undefined
        }),
        isBipolar && h('line', {
          className: 'gds-knob-mid',
          x1: 24,
          x2: 24,
          y1: 3.5,
          y2: 8
        }),
        activeArc && h('path', {
          className: 'gds-knob-arc',
          d: activeArc
        }),
        h('line', {
          className: 'gds-knob-ind',
          x1: base[0],
          x2: tip[0],
          y1: base[1],
          y2: tip[1]
        })
      )
    ),
    (label || shouldShowValue) && h('div', { className: 'gds-knob-txt' },
      label && h('span', { className: 'gds-knob-lab' },
        label
      ),
      shouldShowValue && h('output', { className: 'gds-knob-val' },
        shown
      )
    )
  )
}

export { Knob }
