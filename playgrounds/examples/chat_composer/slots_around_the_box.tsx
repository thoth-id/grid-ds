import { ChatComposer, IconButton } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function SlotsAroundTheBox() {
  const [last, setLast] = useState('nothing')

  return (
    <div style={{ maxWidth: 480, width: '100%' }}>
      <ChatComposer
        label="Reply to Camila"
        placeholder="Reply to Camila"
        onAttach={() => setLast('Attach')}
        onSend={setLast}
      >
        <ChatComposer.Leading>
          <IconButton aria-label="Add a link" icon="public" onClick={() => setLast('Add a link')} />
        </ChatComposer.Leading>
        <ChatComposer.Trailing>
          <IconButton aria-label="Record audio" icon="mic" onClick={() => setLast('Record audio')} />
        </ChatComposer.Trailing>
      </ChatComposer>
      <p style={{ marginTop: 16 }}>Last action: {last}</p>
    </div>
  )
}
