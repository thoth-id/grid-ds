import { Fader } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function ASendLevelInPercent() {
  const [send, setSend] = useState(60)

  return (
    <div>
      <Fader
        label="Reverb send"
        orientation="horizontal"
        unit="percent"
        value={send}
        onValueChange={setSend}
      />
      <p
        style={{
          marginTop: 16,
          textAlign: 'center'
        }}
      >
        {send === 0 ? 'No reverb' : `Reverb at ${send}%`}
      </p>
    </div>
  )
}
