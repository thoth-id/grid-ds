import { ChatComposer, IconButton } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function ACustomAction() {
  const [isReplying, setReplying] = useState(false)

  return (
    <div style={{ maxWidth: 480, width: '100%' }}>
      <ChatComposer onSend={() => setReplying(true)}>
        <ChatComposer.Action>
          {({ empty, send }) =>
            isReplying ? (
              <IconButton aria-label="Stop" icon="stop" onClick={() => setReplying(false)} />
            ) : (
              <IconButton aria-label="Send" disabled={empty} icon="send" variant="primary" onClick={send} />
            )
          }
        </ChatComposer.Action>
      </ChatComposer>
      <p style={{ marginTop: 16 }}>{isReplying ? 'Replying. Press Stop.' : 'Type and send.'}</p>
    </div>
  )
}
