import { InputColor } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const PRESETS = ['#c62828', '#9a4a00', '#157030', '#1f5fbf']

export default function YourOwnSwatches() {
  const [colour, setColour] = useState('#c62828')

  return (
    <div style={{ maxWidth: 300, width: '100%' }}>
      <InputColor
        label="Chart line"
        presets={PRESETS}
        value={colour}
        onValueChange={setColour}
      />
      <p style={{ marginTop: 16 }}>Saved: {colour}</p>
    </div>
  )
}
