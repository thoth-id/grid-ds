import { ChatComposer } from '@thoth-dev/grid-ds'
import { useState } from 'react'

function getStatus(attempts: number): string {
  if (attempts === 0) {
    return 'Press send.'
  }

  return attempts === 1 ? 'Not sent. Your text is still here.' : 'Sent.'
}

export default function KeepADraftThatFails() {
  const [draft, setDraft] = useState('See you at 10.')
  const [attempts, setAttempts] = useState(0)

  function onSend() {
    const next = attempts + 1

    setAttempts(next)

    // A controlled box is only cleared by you, here when the second try works.
    if (next > 1) {
      setDraft('')
    }
  }

  return (
    <div style={{ maxWidth: 480, width: '100%' }}>
      <ChatComposer value={draft} onSend={onSend} onValueChange={setDraft} />
      <p style={{ marginTop: 16 }}>{getStatus(attempts)}</p>
    </div>
  )
}
