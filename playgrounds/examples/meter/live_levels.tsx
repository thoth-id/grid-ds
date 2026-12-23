import { Button, Meter } from '@thoth-dev/grid-ds'
import { useEffect, useState } from 'react'

/** Sample levels in dB, in place of the audio of an app. */
function getLevel(step: number, channel: number): number {
  const swell = 12 * Math.sin(step * 0.45 + channel * 2)

  return Math.round(-18 + swell + 5 * Math.sin(step * 1.7 + channel))
}

export default function LiveLevels() {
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
    <div
      style={{
        alignItems: 'center',
        display: 'flex',
        flexDirection: 'column',
        gap: 16
      }}
    >
      <Meter
        label="Master level"
        labels
        value={[getLevel(step, 0), getLevel(step, 1)]}
      />
      <Button onClick={() => setRunning(!isRunning)}>
        {isRunning ? 'Stop' : 'Start'}
      </Button>
    </div>
  )
}
