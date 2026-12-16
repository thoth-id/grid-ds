import { audioBands, audioClamp, audioDb, audioVisible } from '../../../../core/src/audio'
import { cx } from '../../../../core/src/utils'
import { useT } from '../../shared/i18n'
import { h, useEffect, useRef, useState } from '../../shared/react'
import type { CSSProperties, ReactElement, ReactNode } from 'react'

export interface SpectrumProps {
  analyser?: AnalyserNode
  bands?: number
  bins?: number[]
  className?: string
  fMax?: number
  fMin?: number
  height?: number
  label?: string
  max?: number
  min?: number
  mode?: 'bars' | 'line'
  sampleRate?: number
}

interface SpectrumLive {
  bins: number[]
  rate: number
}

type SpectrumVars = CSSProperties & Record<`--${string}`, string | number>

function getSpectrumFrequency(frequency: number): string {
  if (frequency >= 1000) {
    return `${(frequency / 1000).toFixed(1)} kHz`
  }

  return `${Math.round(frequency)} Hz`
}

function Spectrum(props: SpectrumProps): ReactElement {
  const {
    analyser,
    bands,
    bins: binsProp,
    className,
    fMax,
    fMin,
    height,
    label,
    max: maxProp,
    min: minProp,
    mode,
    sampleRate
  } = props
  const t = useT()
  const min = minProp ?? -80
  const max = maxProp ?? 0
  const isLine = mode === 'line'
  const [live, setLive] = useState<SpectrumLive | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!analyser) {
      setLive(null)

      return
    }

    const element = rootRef.current

    if (!element) {
      return
    }

    const source = analyser
    const buffer = new Float32Array(source.frequencyBinCount)
    let frameId = 0

    function frame(): void {
      source.getFloatFrequencyData(buffer)
      setLive({
        bins: Array.from(buffer),
        rate: source.context.sampleRate
      })
      frameId = requestAnimationFrame(frame)
    }

    const unobserve = audioVisible(element, (isVisible) => {
      if (isVisible && !frameId) {
        frameId = requestAnimationFrame(frame)
      }

      if (!isVisible && frameId) {
        cancelAnimationFrame(frameId)
        frameId = 0
      }
    })

    return () => {
      unobserve()
      cancelAnimationFrame(frameId)
    }
  }, [analyser])

  const fallbackRate = sampleRate || 48000
  const bins = live?.bins ?? binsProp ?? []
  const rate = live?.rate ?? fallbackRate
  const minFrequency = fMin || 20
  const maxFrequency = Math.min(fMax || 20000, rate / 2)
  const count = bands || (isLine ? 120 : 48)
  const hasBins = bins.length > 1
  const values = hasBins ? audioBands(bins, rate, count, minFrequency, maxFrequency, min) : []
  const span = Math.log(maxFrequency / minFrequency)
  const hasValues = values.length > 0
  let highest = 0

  for (let index = 0; index < values.length; index++) {
    if (values[index] > values[highest]) {
      highest = index
    }
  }

  function getX(frequency: number): number {
    return Math.log(frequency / minFrequency) / span
  }

  function getFraction(level: number): number {
    return audioClamp((level - min) / (max - min), 0, 1)
  }

  const peakFrequency = hasValues
    ? minFrequency * Math.pow(maxFrequency / minFrequency, (highest + 0.5) / count)
    : 0
  let summary = t('spectrum.none')

  if (hasValues && values[highest] > min) {
    summary = t('spectrum.peak', {
      freq: getSpectrumFrequency(peakFrequency),
      level: audioDb(values[highest], min - 1)
    })
  }

  const frequencies = [100, 1000, 10000].filter((frequency) => frequency > minFrequency && frequency < maxFrequency)
  const rows: number[] = []

  for (let level = max; level >= min; level -= 20) {
    rows.push(level)
  }

  function formatPoint(level: number, index: number): string {
    const x = ((index + 0.5) / count * 1000).toFixed(1)
    const y = ((1 - getFraction(level)) * 100).toFixed(2)

    return `${x},${y}`
  }

  function renderBar(level: number, index: number): ReactElement {
    const fraction = getFraction(level) * 100

    return h('rect', {
      key: index,
      className: 'gds-spec-bar',
      height: fraction.toFixed(2),
      width: (1000 / count - 1.5).toFixed(2),
      x: (index * 1000 / count + 0.75).toFixed(2),
      y: (100 - fraction).toFixed(2)
    })
  }

  function renderShape(): ReactNode {
    if (!isLine) {
      return values.map(renderBar)
    }

    if (!hasValues) {
      return null
    }

    return h('polyline', {
      className: 'gds-spec-line',
      fill: 'none',
      points: values.map(formatPoint).join(' ')
    })
  }

  function renderRowLabel(level: number): ReactElement {
    return h('span', {
      key: level,
      style: { top: `${(1 - getFraction(level)) * 100}%` }
    },
      level
    )
  }

  function renderRowLine(level: number): ReactElement {
    const y = (1 - getFraction(level)) * 100

    return h('line', {
      key: `y${level}`,
      className: 'gds-spec-grid',
      x1: 0,
      x2: 1000,
      y1: y,
      y2: y
    })
  }

  function renderFreqLine(frequency: number): ReactElement {
    const x = getX(frequency) * 1000

    return h('line', {
      key: `x${frequency}`,
      className: 'gds-spec-grid',
      x1: x,
      x2: x,
      y1: 0,
      y2: 100
    })
  }

  function renderFreqLabel(frequency: number): ReactElement {
    return h('span', {
      key: frequency,
      style: { left: `${getX(frequency) * 100}%` }
    },
      frequency >= 1000 ? `${frequency / 1000}k` : frequency
    )
  }

  const style: SpectrumVars = { '--gds-height': `${height || 160}px` }
  const shape = renderShape()

  return h('div', {
    ref: rootRef,
    'aria-label': t('spectrum.summary', {
      label: label || t('spectrum.label'),
      summary
    }),
    className: cx('gds-spec', className),
    role: 'img',
    style
  },
    h('div', {
      'aria-hidden': true,
      className: 'gds-spec-y'
    },
      rows.map(renderRowLabel)
    ),
    h('div', {
      'aria-hidden': true,
      className: 'gds-spec-plot'
    },
      h('svg', {
        focusable: 'false',
        preserveAspectRatio: 'none',
        viewBox: '0 0 1000 100'
      },
        rows.map(renderRowLine),
        frequencies.map(renderFreqLine),
        shape
      )
    ),
    h('div', {
      'aria-hidden': true,
      className: 'gds-spec-x'
    },
      frequencies.map(renderFreqLabel)
    )
  )
}

export { Spectrum }
