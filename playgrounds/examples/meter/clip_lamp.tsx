import { Button, Meter } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function ClipLamp() {
  const [isLoud, setLoud] = useState(false)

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
        clip
        label="Input level"
        peakStyle="tick"
        value={isLoud ? 0 : -14}
      />
      <Button onClick={() => setLoud(!isLoud)}>
        {isLoud ? 'Lower the input' : 'Overload the input'}
      </Button>
    </div>
  )
}
