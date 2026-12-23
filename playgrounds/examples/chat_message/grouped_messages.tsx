import { ChatMessage } from '@thoth-dev/grid-ds'

export default function GroupedMessages() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 480, width: '100%' }}>
      <ChatMessage author="João Pereira" time="2026-03-12T09:12">
        The X-ray is ready.
      </ChatMessage>
      <ChatMessage author="João Pereira" grouped time="2026-03-12T09:13">
        I can send it to you now.
      </ChatMessage>
    </div>
  )
}
