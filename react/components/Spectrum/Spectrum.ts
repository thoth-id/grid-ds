import { audioBands, audioClamp, audioDb, audioVisible } from '../../../core/lib/audio'
import { cx } from '../../../core/lib/utils'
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
    let raf = 0

    function frame(): void {
      source.getFloatFrequencyData(buffer)
      setLive({
        bins: Array.from(buffer),
        rate: source.context.sampleRate
      })
      raf = requestAnimationFrame(frame)
    }

    const stop = audioVisible(element, (isVisible) => {
      if (isVisible && !raf) {
        raf = requestAnimationFrame(frame)
      }

      if (!isVisible && raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    })

    return () => {
      stop()
      cancelAnimationFrame(raf)
    }
  }, [analyser])

  const bins = live ? live.bins : binsProp || []
  const rate = live ? live.rate : sampleRate || 48000
  const fmin = fMin || 20
  const fmax = Math.min(fMax || 20000, rate / 2)
  const count = bands || (isLine ? 120 : 48)
  const hasBins = bins.length > 1
  const values = hasBins ? audioBands(bins, rate, count, fmin, fmax, min) : []
  const span = Math.log(fmax / fmin)
  const hasValues = values.length > 0
  let highest = 0

  for (let index = 0; index < values.length; index++) {
    if (values[index] > values[highest]) {
      highest = index
    }
  }

  function getX(frequency: number): number {
    return Math.log(frequency / fmin) / span
  }

  function getFraction(level: number): number {
    return audioClamp((level - min) / (max - min), 0, 1)
  }

  const peakFrequency = hasValues
    ? fmin * Math.pow(fmax / fmin, (highest + 0.5) / count)
    : 0
  let summary = t('spectrum.none')

  if (hasValues && values[highest] > min) {
    summary = t('spectrum.peak', {
      freq: getSpectrumFrequency(peakFrequency),
      level: audioDb(values[highest], min - 1)
    })
  }

  const freqs = [100, 1000, 10000].filter((freq) => freq > fmin && freq < fmax)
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

  function renderFreqLine(freq: number): ReactElement {
    const x = getX(freq) * 1000

    return h('line', {
      key: `x${freq}`,
      className: 'gds-spec-grid',
      x1: x,
      x2: x,
      y1: 0,
      y2: 100
    })
  }

  function renderFreqLabel(freq: number): ReactElement {
    return h('span', {
      key: freq,
      style: { left: `${getX(freq) * 100}%` }
    },
      freq >= 1000 ? `${freq / 1000}k` : freq
    )
  }

  const style: SpectrumVars = { '--h': `${height || 160}px` }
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
        freqs.map(renderFreqLine),
        shape
      )
    ),
    h('div', {
      'aria-hidden': true,
      className: 'gds-spec-x'
    },
      freqs.map(renderFreqLabel)
    )
  )
}

export { Spectrum }
