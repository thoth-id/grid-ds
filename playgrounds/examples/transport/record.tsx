import { Transport } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function Record() {
  const [isRecording, setRecording] = useState(false)

  return (
    <div
      style={{
        alignItems: 'center',
        display: 'flex',
        flexDirection: 'column',
        gap: 16
      }}
    >
      <Transport
        controls={['record']}
        label="Recorder"
        recording={isRecording}
        onRecordingChange={setRecording}
      />
      <span>{isRecording ? 'Recording' : 'Ready to record'}</span>
    </div>
  )
}
