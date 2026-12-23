import { ChatComposer } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function SendAMessage() {
  const [sent, setSent] = useState('nothing')

  return (
    <div style={{ maxWidth: 480, width: '100%' }}>
      <ChatComposer onSend={setSent} />
      <p style={{ marginTop: 16 }}>Sent: {sent}</p>
    </div>
  )
}
