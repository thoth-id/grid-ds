import { Transport } from '@thoth-dev/grid-ds'
import { useEffect, useState } from 'react'

const DURATION = 252

export default function ARunningClock() {
  const [isLooping, setLooping] = useState(false)
  const [isPlaying, setPlaying] = useState(false)
  const [time, setTime] = useState(83.4)

  useEffect(() => {
    // Grid's screenshot checks set this flag, to hold moving things still.
    if (!isPlaying || '__GRID_STILL' in window) {
      return
    }

    const timer = setInterval(() => {
      setTime((current) => Math.min(current + 0.1, DURATION))
    }, 100)

    return () => clearInterval(timer)
  }, [isPlaying])

  useEffect(() => {
    if (!isPlaying || time < DURATION) {
      return
    }

    if (isLooping) {
      setTime(0)
    } else {
      setPlaying(false)
    }
  }, [isLooping, isPlaying, time])

  return (
    <Transport
      controls={['back', 'forward', 'loop']}
      duration={DURATION}
      label="Episode 42"
      loop={isLooping}
      playing={isPlaying}
      time={time}
      onBack={() => setTime(Math.max(time - 5, 0))}
      onForward={() => setTime(Math.min(time + 5, DURATION))}
      onLoopChange={setLooping}
      onPlayingChange={setPlaying}
      onStop={() => setTime(0)}
    />
  )
}
