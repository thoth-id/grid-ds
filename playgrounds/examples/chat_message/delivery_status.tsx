import { ChatMessage } from '@thoth-dev/grid-ds'

export default function DeliveryStatus() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 480, width: '100%' }}>
      <ChatMessage own status="sent" time="2026-03-12T09:12">
        Sent, one check.
      </ChatMessage>
      <ChatMessage own status="delivered" time="2026-03-12T09:13">
        Delivered, two checks.
      </ChatMessage>
      <ChatMessage own status="read" time="2026-03-12T09:20">
        Read, two checks in the text colour.
      </ChatMessage>
    </div>
  )
}
