import { audioClamp, audioDb } from '../../../../core/src/audio'
import { cx } from '../../../../core/src/utils'
import { useT } from '../../shared/i18n'
import { h, useEffect, useRef, useState } from '../../shared/react'
import type { CSSProperties, ReactElement } from 'react'

export type MeterValue = number | [number, number]

export interface MeterProps {
  className?: string
  clip?: boolean
  clipAt?: number
  label?: string
  labels?: boolean
  length?: number
  max?: number
  min?: number
  orientation?: 'vertical' | 'horizontal'
  peak?: boolean
  peakDecay?: number
  peakHold?: number
  peakStyle?: 'cell' | 'tick'
  segments?: number
  thickness?: number
  unit?: 'db' | 'linear'
  value: MeterValue
  warnAt?: number
  onClipReset?: () => void
}

interface MeterPeakState {
  count: number
  decay: number
  fractions: number[]
  hold: number
  isTick: boolean
  last: number
  frameId: number
  setPeaks: ((update: (previous: number[]) => number[]) => void) | null
  times: number[]
  values: number[]
}

type MeterVars = CSSProperties & Record<`--${string}`, string | number>

function getMeterCellTone(
  position: number,
  warn: number,
  clip: number
): string | null {
  if (position > clip + 1e-9) {
    return 'is-clip'
  }

  if (position > warn + 1e-9) {
    return 'is-warn'
  }

  return null
}

function getMeterPeakIndex(
  state: MeterPeakState,
  index: number,
  fraction: number
): number {
  const peak = state.values[index]

  if (state.isTick) {
    if (peak > fraction + 0.004) {
      return Math.round(peak * 1000) / 1000
    }

    return -1
  }

  const cell = Math.ceil(peak * state.count - 1e-9) - 1
  const isAbove = peak > fraction
  const isPastLit = cell >= Math.ceil(fraction * state.count - 1e-9)

  if (isAbove && isPastLit) {
    return cell
  }

  return -1
}

function Meter(props: MeterProps): ReactElement {
  const {
    className,
    clip: hasClip = false,
    clipAt,
    label,
    labels: hasLabels,
    length,
    max: maxProp,
    min: minProp,
    orientation,
    peak: peakProp,
    peakDecay: peakDecayProp,
    peakHold,
    peakStyle,
    segments,
    thickness,
    unit,
    value,
    warnAt,
    onClipReset
  } = props
  const hasPeak = peakProp !== false
  const peakDecay = peakDecayProp ?? 0.5
  const t = useT()
  const isDb = unit !== 'linear'
  const min = minProp ?? (isDb ? -60 : 0)
  const max = maxProp ?? (isDb ? 0 : 1)
  const isVertical = orientation !== 'horizontal'
  const count = segments || (isVertical ? 24 : 32)
  const isTick = peakStyle === 'tick'
  const values = Array.isArray(value) ? value : [value ?? min]

  function formatLevel(level: number): string {
    if (isDb) {
      return audioDb(level, min)
    }

    return level.toFixed(2)
  }

  function getFraction(level: number): number {
    return audioClamp((level - min) / (max - min), 0, 1)
  }

  const fractions = values.map(getFraction)
  const warn = getFraction(warnAt ?? (isDb ? -12 : 0.7))
  const clipFraction = getFraction(clipAt ?? (isDb ? -3 : 0.92))
  const [isClipped, setClipped] = useState(false)
  const [peaks, setPeaks] = useState<number[]>([])
  const stateRef = useRef<MeterPeakState>({
    count,
    decay: 0,
    fractions,
    hold: 0,
    isTick: false,
    last: 0,
    frameId: 0,
    setPeaks: null,
    times: [],
    values: []
  })
  const key = fractions.join(',')
  const state = stateRef.current

  state.fractions = fractions
  state.count = count
  state.setPeaks = setPeaks
  state.hold = peakHold ?? (isTick ? 1500 : 1200)
  state.isTick = isTick
  state.decay = peakDecay

  useEffect(() => {
    if (!hasPeak) {
      return
    }

    const peakState = stateRef.current
    const now = performance.now()

    for (let index = 0; index < fractions.length; index++) {
      const fraction = fractions[index]
      const current = peakState.values[index]

      if (current === undefined || fraction >= current) {
        peakState.values[index] = fraction
        peakState.times[index] = now
      }
    }

    if (peakState.frameId) {
      return
    }

    peakState.last = now

    function step(time: number): void {
      const delta = (time - peakState.last) / 1000
      const indexes: number[] = []
      let isBusy = false

      peakState.last = time

      for (let index = 0; index < peakState.fractions.length; index++) {
        const fraction = peakState.fractions[index]

        if (peakState.values[index] > fraction) {
          isBusy = true

          if (time - peakState.times[index] > peakState.hold) {
            peakState.values[index] = Math.max(
              fraction,
              peakState.values[index] - peakState.decay * delta
            )
          }
        }

        indexes.push(getMeterPeakIndex(peakState, index, fraction))
      }

      if (peakState.setPeaks) {
        peakState.setPeaks((previous) => {
          if (previous.join() === indexes.join()) {
            return previous
          }

          return indexes
        })
      }

      if (isBusy) {
        peakState.frameId = requestAnimationFrame(step)
      } else {
        peakState.frameId = 0
      }
    }

    peakState.frameId = requestAnimationFrame(step)
  }, [key, hasPeak, isTick])

  useEffect(() => () => {
    cancelAnimationFrame(stateRef.current.frameId)
    stateRef.current.frameId = 0
  }, [])

  const topLevel = Math.max(...values)
  const isHit = hasClip && topLevel >= max - (max - min) * 0.002

  useEffect(() => {
    if (isHit && !isClipped) {
      setClipped(true)
    }
  }, [isHit, isClipped])

  const names = values.length > 1 ? [t('audio.left'), t('audio.right')] : []
  const defaultLength = isVertical ? 160 : 200
  const style: MeterVars = {
    '--gds-len': `${length || defaultLength}px`,
    '--gds-th': `${thickness || 10}px`
  }
  const valueNow = Math.round(audioClamp(topLevel, min, max) * 100) / 100

  function formatChannel(level: number, index: number): string {
    const channelName = names[index]

    if (channelName) {
      return `${channelName} ${formatLevel(level)}`
    }

    return formatLevel(level)
  }

  function onReset(): void {
    setClipped(false)
    onClipReset?.()
  }

  function renderChannel(fraction: number, channel: number): ReactElement {
    const lit = Math.ceil(fraction * count - 1e-9)
    const cells: ReactElement[] = []
    const tickStyle: MeterVars = { '--gds-pk': peaks[channel] }

    for (let index = 0; index < count; index++) {
      const position = (index + 1) / count

      cells.push(h('i', {
        key: index,
        className: cx(
          getMeterCellTone(position, warn, clipFraction),
          index < lit && 'is-on',
          hasPeak && !isTick && peaks[channel] === index && 'is-peak'
        )
      }))
    }

    return h('div', {
      key: channel,
      'aria-hidden': true,
      className: 'gds-meter-c'
    },
      hasLabels && names[channel] && h('span', { className: 'gds-meter-lab' },
        names[channel]
      ),
      h('span', { className: 'gds-meter-ch' },
        cells,
        hasPeak && isTick && peaks[channel] >= 0 && h('b', {
          className: 'gds-meter-tick',
          style: tickStyle
        })
      )
    )
  }

  const meter = h('div', {
    'aria-label': label || t('meter.label'),
    'aria-valuemax': max,
    'aria-valuemin': min,
    'aria-valuenow': valueNow,
    'aria-valuetext': values.map(formatChannel).join(', '),
    className: cx(
      'gds-meter',
      isVertical ? 'gds-meter--v' : 'gds-meter--h',
      className
    ),
    role: 'meter',
    style
  },
    fractions.map(renderChannel)
  )

  if (!hasClip) {
    return meter
  }

  const wrapClass = cx('gds-meter-wrap', isVertical ? 'is-v' : 'is-h')
  const clipKey = isClipped ? 'meter.clipped' : 'meter.clip'

  return h('div', { className: wrapClass },
    meter,
    h('button', {
      'aria-label': t(clipKey, {
        label: label || t('meter.label')
      }),
      className: cx('gds-meter-clip', isClipped && 'is-on'),
      type: 'button',
      onClick: onReset
    })
  )
}

export { Meter }
