import { Spectrum } from '@thoth-dev/grid-ds'

/** Sample bins in dB, from 0 to 24 kHz: a falling level with one resonance. */
const BINS = Array.from({ length: 1024 }, (_, index) => {
  const frequency = (index + 0.5) * 24000 / 1024

  const resonance = 14 * Math.exp(-6 * Math.log2(frequency / 1800) ** 2)

  return -12 - 18 * Math.log10(1 + frequency / 300) + resonance
})

export default function ALineOverPartOfTheRange() {
  return (
    <div style={{ maxWidth: 560, width: '100%' }}>
      <Spectrum
        bins={BINS}
        fMax={8000}
        fMin={60}
        height={120}
        label="Guitar"
        min={-60}
        mode="line"
      />
    </div>
  )
}
