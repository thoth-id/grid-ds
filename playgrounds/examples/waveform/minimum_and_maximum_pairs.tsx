import { Waveform } from '@thoth-dev/grid-ds'

/** Sample peaks: a minimum and a maximum for each point. */
const PEAKS = Array.from({ length: 400 }, (_, index) => {
  const level = 0.1 + 0.8 * Math.abs(Math.sin(index * 0.11))

  return [-level * (0.5 + 0.4 * Math.abs(Math.sin(index * 0.7))), level]
}).flat()

export default function MinimumAndMaximumPairs() {
  return (
    <div style={{ maxWidth: 640, width: '100%' }}>
      <Waveform
        defaultValue={2.4}
        duration={18}
        format="pairs"
        height={72}
        label="Jingle"
        peaks={PEAKS}
        step={0.5}
      />
    </div>
  )
}
