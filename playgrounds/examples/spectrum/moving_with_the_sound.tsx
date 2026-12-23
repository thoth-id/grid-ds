import { Button, Spectrum } from '@thoth-dev/grid-ds'
import { useEffect, useState } from 'react'

/** Sample bins in dB, in place of the audio of an app. */
function getBins(step: number): number[] {
  return Array.from({ length: 512 }, (_, index) => {
    const frequency = (index + 0.5) * 24000 / 512
    const formant = (centre: number) => {
      return Math.exp(-5 * Math.log2(frequency / centre) ** 2)
    }
    const low = formant(200 + 40 * Math.sin(step * 0.3))
    const high = formant(1500 + 900 * Math.sin(step * 0.17))

    return -16 - 20 * Math.log10(1 + frequency / 200) + 16 * low + 12 * high
  })
}

export default function MovingWithTheSound() {
  const [isRunning, setRunning] = useState(false)
  const [step, setStep] = useState(0)

  useEffect(() => {
    // Grid's screenshot checks set this flag, to hold moving things still.
    if (!isRunning || '__GRID_STILL' in window) {
      return
    }

    const timer = setInterval(() => setStep((current) => current + 1), 80)

    return () => clearInterval(timer)
  }, [isRunning])

  return (
    <div style={{ maxWidth: 560, width: '100%' }}>
      <Spectrum bins={getBins(step)} label="Master bus" />
      <div style={{ marginTop: 8 }}>
        <Button onClick={() => setRunning(!isRunning)}>
          {isRunning ? 'Stop' : 'Start'}
        </Button>
      </div>
    </div>
  )
}
