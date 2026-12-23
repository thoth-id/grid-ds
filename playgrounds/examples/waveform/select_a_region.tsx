import { Button, Waveform } from '@thoth-dev/grid-ds'
import { useState } from 'react'
import type { WaveformSelection } from '@thoth-dev/grid-ds'

/** Sample peaks, precomputed once per file. */
const PEAKS = Array.from({ length: 600 }, (_, index) => {
  return 0.1 + 0.8 * Math.abs(Math.sin(index * 0.21) * Math.sin(index * 0.029))
})

export default function SelectARegion() {
  const [selection, setSelection] = useState<WaveformSelection | null>({
    end: 131,
    start: 96
  })

  return (
    <div style={{ maxWidth: 640, width: '100%' }}>
      <Waveform
        defaultValue={96}
        duration={252}
        label="Episode 42"
        peaks={PEAKS}
        selectable
        selection={selection}
        onSelectionChange={setSelection}
      />
      <div style={{ marginTop: 8 }}>
        <Button disabled={!selection} onClick={() => setSelection(null)}>
          Clear selection
        </Button>
      </div>
    </div>
  )
}
