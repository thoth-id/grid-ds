import { Spectrum } from '@thoth-dev/grid-ds'

/** Sample bins in dB, from 0 to 24 kHz, as an AnalyserNode reports them. */
const BINS = Array.from({ length: 1024 }, (_, index) => {
  const frequency = (index + 0.5) * 24000 / 1024
  const formant = (centre: number) => {
    return Math.exp(-5 * Math.log2(frequency / centre) ** 2)
  }

  const peaks = 16 * formant(190) + 12 * formant(500) + 9 * formant(2400)

  return -14 - 20 * Math.log10(1 + frequency / 200) + peaks
})

export default function BarsOfAVoice() {
  return (
    <div style={{ maxWidth: 560, width: '100%' }}>
      <Spectrum bins={BINS} label="Host voice" />
    </div>
  )
}
