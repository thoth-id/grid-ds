import { ChatMessage } from '@thoth-dev/grid-ds'

export default function ReceivedAndSent() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 480, width: '100%' }}>
      <ChatMessage author="Camila Rocha" time="2026-03-12T09:12">
        Can we move the appointment to 10?
      </ChatMessage>
      <ChatMessage own status="read" time="2026-03-12T09:13">
        Yes, 10 works.
      </ChatMessage>
    </div>
  )
}
