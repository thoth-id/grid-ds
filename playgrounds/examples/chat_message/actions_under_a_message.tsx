import { ChatMessage, IconButton } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function ActionsUnderAMessage() {
  const [last, setLast] = useState('nothing')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 480, width: '100%' }}>
      <ChatMessage author="Assistant" time="2026-03-12T09:12">
        Your next free slot is Thursday at 2 PM.
        <ChatMessage.Actions>
          <IconButton
            aria-label="Copy answer"
            icon="content_copy"
            size="sm"
            variant="ghost"
            onClick={() => setLast('Copy')}
          />
          <IconButton
            aria-label="Try again"
            icon="refresh"
            size="sm"
            variant="ghost"
            onClick={() => setLast('Try again')}
          />
        </ChatMessage.Actions>
      </ChatMessage>
      <p style={{ marginTop: 16 }}>Last action: {last}</p>
    </div>
  )
}
