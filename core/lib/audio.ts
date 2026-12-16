import type { Translate } from './i18n'
import { pad } from './utils'

function getAudioGain(volume: number, unit: string, min: number): number {
  if (unit !== 'percent') {
    return volume
  }

  if (volume <= 0) {
    return min
  }

  return 20 * Math.log(volume / 100) / Math.LN10
}

export function audioStops(min: number, max: number, ticks: number[]): number[] {
  const middle = ticks
    .filter((tick) => tick > min && tick < max)
    .sort((a, b) => b - a)

  return [max].concat(middle, [min])
}

export function audioToFrac(value: number, stops: number[]): number {
  const clamped = audioClamp(value, stops[stops.length - 1], stops[0])
  let index = 0

  while (index < stops.length - 2 && clamped < stops[index + 1]) {
    index++
  }

  const position = (stops[index] - clamped) / (stops[index] - stops[index + 1])

  return 1 - (index + position) / (stops.length - 1)
}

export function audioFromFrac(fraction: number, stops: number[]): number {
  const scaled = (1 - audioClamp(fraction, 0, 1)) * (stops.length - 1)
  const index = Math.min(Math.floor(scaled), stops.length - 2)

  return stops[index] - (scaled - index) * (stops[index] - stops[index + 1])
}

export function audioSendMeter(
  level: number | number[],
  volume: number,
  unit: string,
  min: number
): number | number[] {
  const gain = getAudioGain(volume, unit, min)

  function add(value: number): number {
    return audioClamp(value + gain, min, 0)
  }

  if (Array.isArray(level)) {
    return [add(level[0]), add(level[1])]
  }

  return add(level)
}

export function audioVisible(
  element: Element,
  onChange: (isVisible: boolean) => void
): () => void {
  let isSeen = false

  function sync(): void {
    onChange(isSeen && !document.hidden)
  }

  const observer = new IntersectionObserver((entries) => {
    isSeen = entries[0].isIntersecting
    sync()
  })

  observer.observe(element)
  document.addEventListener('visibilitychange', sync)

  return () => {
    observer.disconnect()
    document.removeEventListener('visibilitychange', sync)
    onChange(false)
  }
}

export function audioBands(
  bins: ArrayLike<number>,
  rate: number,
  count: number,
  minFreq: number,
  maxFreq: number,
  min: number
): number[] {
  const binCount = bins.length
  const binWidth = rate / 2 / binCount
  const ratio = maxFreq / minFreq
  const bands: number[] = []

  for (let band = 0; band < count; band++) {
    const lo = minFreq * Math.pow(ratio, band / count) / binWidth
    const hi = minFreq * Math.pow(ratio, (band + 1) / count) / binWidth
    let value = -Infinity

    if (hi - lo < 1) {
      const center = (lo + hi) / 2
      const index = Math.min(binCount - 2, Math.max(0, Math.floor(center)))
      const a = bins[index]
      const b = bins[index + 1]

      value = a + (b - a) * Math.min(1, Math.max(0, center - index))
    } else {
      const first = Math.max(0, Math.floor(lo))
      const last = Math.min(binCount - 1, Math.floor(hi))

      for (let bin = first; bin <= last; bin++) {
        if (bins[bin] > value) {
          value = bins[bin]
        }
      }
    }

    bands.push(isFinite(value) ? value : min)
  }

  return bands
}

export function audioClamp(value: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, value))
}

export function audioSnap(value: number, lo: number, hi: number, step: number): number {
  const snapped = Math.round((value - lo) / step) * step + lo

  return audioClamp(Math.round(snapped * 10000) / 10000, lo, hi)
}

export function audioDb(value: number, min: number): string {
  if (value <= min) {
    return '-inf'
  }

  if (Math.abs(value) < 0.05) {
    return '0.0 dB'
  }

  const sign = value > 0 ? '+' : ''

  return sign + value.toFixed(1) + ' dB'
}

export function audioKey(
  event: { key: string },
  value: number,
  lo: number,
  hi: number,
  step: number
): number | null {
  const { key } = event

  if (key === 'ArrowUp' || key === 'ArrowRight') {
    return audioClamp(value + step, lo, hi)
  }

  if (key === 'ArrowDown' || key === 'ArrowLeft') {
    return audioClamp(value - step, lo, hi)
  }

  if (key === 'PageUp') {
    return audioClamp(value + step * 10, lo, hi)
  }

  if (key === 'PageDown') {
    return audioClamp(value - step * 10, lo, hi)
  }

  if (key === 'Home') {
    return audioClamp(lo, lo, hi)
  }

  if (key === 'End') {
    return audioClamp(hi, lo, hi)
  }

  return null
}

export function audioPan(value: number, t: Translate): string {
  if (value === 0) {
    return t('audio.center')
  }

  const side = t(value < 0 ? 'audio.left' : 'audio.right')

  return side + Math.abs(value)
}

export function audioTime(
  time: number | null | undefined,
  hasMs?: boolean,
  total?: number | null
): string {
  const seconds = Math.max(0, time || 0)
  const rest = seconds - Math.floor(seconds / 60) * 60
  const reference = total ?? seconds
  let minutes = Math.floor(seconds / 60)
  let hours = 0

  if (reference >= 3600) {
    hours = Math.floor(minutes / 60)
    minutes -= hours * 60
  }

  const head = hours ? hours + ':' + pad(minutes) : pad(minutes)

  if (!hasMs) {
    return head + ':' + pad(Math.floor(rest + 1e-6))
  }

  const millis = String(Math.floor((rest % 1) * 1000 + 1e-6)).padStart(3, '0')

  return head + ':' + pad(Math.floor(rest)) + '.' + millis
}
