import { HoldButton } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function ReleaseDelay() {
  const [isRecording, setIsRecording] = useState(false)

  return (
    <div style={{ display: 'grid', gap: 8, justifyItems: 'center' }}>
      <HoldButton
        icon="fiber_manual_record"
        releaseDelay={600}
        tone="danger"
        onPressedChange={setIsRecording}
      >
        Record
      </HoldButton>
      <span>{isRecording ? 'Recording' : 'Stopped'}</span>
    </div>
  )
}
