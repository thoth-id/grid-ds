import { Button, ChatThread } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function AnEmptyThread() {
  const [messages, setMessages] = useState<{ id: number, own: boolean, text: string, time: string }[]>([])

  function ask(text: string) {
    setMessages([{ id: 1, own: true, text, time: '2026-03-12T09:12' }])
  }

  return (
    <div style={{ maxWidth: 560, width: '100%' }}>
      <ChatThread height={240} messages={messages}>
        <ChatThread.Empty>
          <p>No messages yet.</p>
          <Button onClick={() => ask('What is free this week?')}>What is free this week?</Button>
        </ChatThread.Empty>
      </ChatThread>
    </div>
  )
}
