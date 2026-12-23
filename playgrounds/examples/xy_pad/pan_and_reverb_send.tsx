import { XYPad } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function PanAndReverbSend() {
  const [value, setValue] = useState({ x: -30, y: 25 })

  return (
    <XYPad
      label="Voice pan and reverb"
      value={value}
      yLabel="Reverb"
      onValueChange={setValue}
    />
  )
}
