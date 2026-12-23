import { ChatMessage, ChatThread, IconButton } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const MESSAGES = [
  { author: 'Assistant', id: 1, slot: 'Thursday 2 PM', time: '2026-03-12T09:12' },
  { author: 'Assistant', id: 2, slot: 'Friday 9 AM', time: '2026-03-12T09:13' }
]

export default function YourOwnRows() {
  const [copied, setCopied] = useState('nothing')

  return (
    <div style={{ maxWidth: 560, width: '100%' }}>
      <ChatThread
        height={240}
        messages={MESSAGES}
        renderMessage={(message, { grouped, locale }) => (
          <ChatMessage author={message.author} grouped={grouped} locale={locale} time={message.time}>
            Free slot: <strong>{message.slot}</strong>
            <ChatMessage.Actions>
              <IconButton
                aria-label={`Copy ${message.slot}`}
                icon="content_copy"
                size="sm"
                variant="ghost"
                onClick={() => setCopied(message.slot)}
              />
            </ChatMessage.Actions>
          </ChatMessage>
        )}
      />
      <p style={{ marginTop: 16 }}>Copied: {copied}</p>
    </div>
  )
}
