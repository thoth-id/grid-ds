import { Waveform } from '@thoth-dev/grid-ds'
import { useState } from 'react'

/** Sample peaks, precomputed once per file. */
const PEAKS = Array.from({ length: 600 }, (_, index) => {
  return 0.1 + 0.8 * Math.abs(Math.sin(index * 0.37) * Math.sin(index * 0.043))
})

export default function SeekInARecording() {
  const [time, setTime] = useState(83)

  return (
    <div style={{ maxWidth: 640, width: '100%' }}>
      <Waveform
        duration={252}
        label="Episode 42"
        peaks={PEAKS}
        value={time}
        onValueChange={setTime}
      />
    </div>
  )
}
