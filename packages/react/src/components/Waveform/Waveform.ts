import { audioClamp, audioTime } from '../../../../core/src/audio'
import { cx } from '../../../../core/src/utils'
import { useControlled } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { h, useEffect, useRef, useState } from '../../shared/react'
import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement
} from 'react'

export interface WaveformSelection {
  end: number
  start: number
}

export interface WaveformProps {
  className?: string
  defaultSelection?: WaveformSelection | null
  defaultValue?: number
  disabled?: boolean
  duration: number
  format?: 'abs' | 'pairs'
  height?: number
  id?: string
  label?: string
  peaks: number[]
  selectable?: boolean
  selection?: WaveformSelection | null
  showTime?: boolean
  step?: number
  value?: number
  onSelectionChange?: (selection: WaveformSelection | null) => void
  onValueChange?: (seconds: number) => void
}

type WaveformVars = CSSProperties & Record<`--${string}`, string | number>

interface WaveformDrag {
  hasMoved: boolean
  isSelecting: boolean
  startTime: number
  x: number
}

const WAVEFORM_RULER = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 1800, 3600]

function getWaveformPath(
  peaks: number[],
  isPairs: boolean,
  columns: number,
  middle: number
): string {
  const count = isPairs ? Math.floor(peaks.length / 2) : peaks.length
  let path = ''

  for (let column = 0; column < columns && count; column++) {
    const first = Math.floor(column * count / columns)
    const last = Math.max(first + 1, Math.floor((column + 1) * count / columns))
    let low = 0
    let high = 0

    for (let index = first; index < last && index < count; index++) {
      const minimum = isPairs ? peaks[index * 2] : -Math.abs(peaks[index])
      const maximum = isPairs ? peaks[index * 2 + 1] : Math.abs(peaks[index])

      if (minimum < low) {
        low = minimum
      }

      if (maximum > high) {
        high = maximum
      }
    }

    let topY = middle - audioClamp(high, 0, 1) * (middle - 1)
    let bottomY = middle - audioClamp(low, -1, 0) * (middle - 1)

    if (bottomY - topY < 1) {
      topY = middle - 0.5
      bottomY = middle + 0.5
    }

    path += `M${column * 3 + 1.5} ${topY.toFixed(1)}V${bottomY.toFixed(1)}`
  }

  return path
}

function getWaveformKeyTime(
  key: string,
  time: number,
  step: number,
  duration: number
): number | null {
  if (key === 'ArrowRight') {
    return time + step
  }

  if (key === 'ArrowLeft') {
    return time - step
  }

  if (key === 'PageUp') {
    return time + 10 * step
  }

  if (key === 'PageDown') {
    return time - 10 * step
  }

  if (key === 'Home') {
    return 0
  }

  if (key === 'End') {
    return duration
  }

  return null
}

function getWaveformAnchor(
  selection: WaveformSelection | null,
  time: number
): number {
  if (!selection) {
    return time
  }

  if (Math.abs(selection.start - time) < 1e-6) {
    return selection.end
  }

  if (Math.abs(selection.end - time) < 1e-6) {
    return selection.start
  }

  return time
}

function Waveform(props: WaveformProps): ReactElement {
  const {
    className,
    defaultSelection: defaultSelectionProp,
    defaultValue: defaultValueProp,
    disabled,
    duration: durationProp,
    format,
    height: heightProp,
    id,
    label,
    peaks,
    selectable,
    selection: selectionProp,
    showTime: showTimeProp,
    step: stepProp,
    value,
    onSelectionChange,
    onValueChange
  } = props
  const defaultSelection = defaultSelectionProp || null
  const defaultValue = defaultValueProp || 0
  const shouldShowTime = showTimeProp !== false
  const t = useT()
  const duration = Math.max(0.001, durationProp)
  const isPairs = format === 'pairs'
  const step = stepProp || 1
  const height = heightProp || 96
  const [rawTime, setTime] = useControlled(value, defaultValue)
  const [selection, setSelection] = useControlled<WaveformSelection | null>(
    selectionProp,
    defaultSelection
  )
  const [width, setWidth] = useState(600)
  const trackRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<WaveformDrag | null>(null)
  const anchorRef = useRef<number | null>(null)
  const time = audioClamp(rawTime, 0, duration)

  useEffect(() => {
    const element = trackRef.current

    if (!element) {
      return
    }

    setWidth(element.clientWidth || 600)

    const observer = new ResizeObserver(() => {
      setWidth(element.clientWidth || 600)
    })

    observer.observe(element)

    return () => {
      observer.disconnect()
    }
  }, [])

  function seek(next: number): void {
    const clamped = audioClamp(next, 0, duration)

    if (clamped === time) {
      return
    }

    setTime(clamped)
    onValueChange?.(clamped)
  }

  function updateSelection(next: WaveformSelection | null): void {
    setSelection(next)
    onSelectionChange?.(next)
  }

  function selectRange(first: number, second: number): void {
    updateSelection({
      end: Math.max(first, second),
      start: Math.min(first, second)
    })
  }

  function getPosition(event: ReactPointerEvent<HTMLDivElement>): number {
    const rect = event.currentTarget.getBoundingClientRect()

    return audioClamp((event.clientX - rect.left) / rect.width, 0, 1) * duration
  }

  function formatPercent(seconds: number): string {
    return `${seconds / duration * 100}%`
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>): void {
    const isNotPrimary = event.button !== 0

    if (disabled || isNotPrimary) {
      return
    }

    event.currentTarget.setPointerCapture(event.pointerId)

    const rect = event.currentTarget.getBoundingClientRect()
    const isInRuler = event.clientY - rect.top < 22
    const position = getPosition(event)

    dragRef.current = {
      hasMoved: false,
      isSelecting: Boolean(selectable) && !isInRuler,
      startTime: position,
      x: event.clientX
    }
    anchorRef.current = null
    seek(position)
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>): void {
    const drag = dragRef.current

    if (!drag) {
      return
    }

    const position = getPosition(event)

    if (!drag.isSelecting) {
      seek(position)

      return
    }

    const isSmallMove = Math.abs(event.clientX - drag.x) < 4

    if (!drag.hasMoved && isSmallMove) {
      return
    }

    drag.hasMoved = true
    selectRange(drag.startTime, position)
  }

  function onPointerUp(): void {
    const drag = dragRef.current

    dragRef.current = null

    if (drag?.isSelecting && !drag.hasMoved && selection) {
      updateSelection(null)
    }
  }

  function onPointerCancel(): void {
    dragRef.current = null
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
    if (disabled) {
      return
    }

    if (event.key === 'Escape') {
      if (selection) {
        event.preventDefault()
        updateSelection(null)
      }

      return
    }

    const next = getWaveformKeyTime(event.key, time, step, duration)

    if (next === null) {
      return
    }

    event.preventDefault()

    const target = audioClamp(next, 0, duration)

    if (selectable && event.shiftKey) {
      if (anchorRef.current === null) {
        anchorRef.current = getWaveformAnchor(selection, time)
      }

      selectRange(anchorRef.current, target)
    } else {
      anchorRef.current = null

      if (selection) {
        updateSelection(null)
      }
    }

    seek(target)
  }

  function onBlur(): void {
    anchorRef.current = null
  }

  function renderMark(mark: number): ReactElement {
    const text = audioTime(mark, false, duration)

    return h('span', {
      key: mark,
      className: 'gds-wave-mark',
      style: { left: formatPercent(mark) }
    },
      h('i'),
      h('em', null, text)
    )
  }

  function renderSelection(selectionClass: string): ReactElement | null {
    if (!selection) {
      return null
    }

    return h('div', {
      className: selectionClass,
      style: {
        left: formatPercent(selection.start),
        width: `${(selection.end - selection.start) / duration * 100}%`
      }
    })
  }

  const columns = Math.max(1, Math.floor(width / 3))
  const middle = height / 2
  const path = getWaveformPath(peaks, isPairs, columns, middle)
  const span = WAVEFORM_RULER.find((seconds) => seconds / duration * width >= 72)
    ?? WAVEFORM_RULER[WAVEFORM_RULER.length - 1]
  const marks: number[] = []

  for (let mark = 0; mark <= duration + 1e-6; mark += span) {
    marks.push(mark)
  }

  const timeText = audioTime(time, false, duration)
  const totalText = audioTime(duration, false, duration)
  let text = t('waveform.value', {
    time: timeText,
    total: totalText
  })

  if (selection) {
    text = t('waveform.valueSelection', {
      end: audioTime(selection.end, false, duration),
      start: audioTime(selection.start, false, duration),
      time: timeText,
      total: totalText
    })
  }

  const style: WaveformVars = { '--gds-height': `${height}px` }
  const viewBox = `0 0 ${width} ${height}`
  const playedClip = `inset(0 ${100 - time / duration * 100}% 0 0)`
  const timeFull = audioTime(time, true, duration)

  function renderFooter(): ReactElement {
    let range: ReactElement | null = null

    if (selection) {
      const rangeText = t('waveform.range', {
        end: audioTime(selection.end, true, duration),
        start: audioTime(selection.start, true, duration)
      })

      range = h('output', null, rangeText)
    }

    return h('div', {
      'aria-hidden': true,
      className: 'gds-wave-foot'
    },
      h('output', null, timeFull),
      range
    )
  }

  return h('div', {
    className: cx('gds-wave', disabled && 'is-disabled', className),
    style
  },
    h('div', {
      ref: trackRef,
      'aria-disabled': disabled || undefined,
      'aria-label': label || t('waveform.label'),
      'aria-valuemax': duration,
      'aria-valuemin': 0,
      'aria-valuenow': Math.round(time * 100) / 100,
      'aria-valuetext': text,
      className: 'gds-wave-track',
      id,
      role: 'slider',
      tabIndex: disabled ? -1 : 0,
      onBlur,
      onKeyDown,
      onPointerCancel,
      onPointerDown,
      onPointerMove,
      onPointerUp
    },
      h('div', {
        'aria-hidden': true,
        className: 'gds-wave-ruler'
      },
        marks.map(renderMark),
        renderSelection('gds-wave-sel is-ruler')
      ),
      h('div', {
        'aria-hidden': true,
        className: 'gds-wave-plot'
      },
        renderSelection('gds-wave-sel'),
        h('svg', {
          className: 'gds-wave-base',
          focusable: 'false',
          height,
          viewBox,
          width
        },
          h('line', {
            className: 'gds-wave-zero',
            x1: 0,
            x2: width,
            y1: middle,
            y2: middle
          }),
          h('path', { d: path })
        ),
        h('svg', {
          className: 'gds-wave-played',
          focusable: 'false',
          height,
          style: { clipPath: playedClip },
          viewBox,
          width
        },
          h('path', { d: path })
        ),
        h('span', {
          className: 'gds-wave-head',
          style: { left: formatPercent(time) }
        },
          h('i')
        )
      )
    ),
    shouldShowTime && renderFooter()
  )
}

export { Waveform }
