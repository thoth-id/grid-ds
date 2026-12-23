import { ChatMessage } from '@thoth-dev/grid-ds'

export default function Attachments() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 480, width: '100%' }}>
      <ChatMessage
        attachments={[
          { href: 'https://example.com/budget.pdf', name: 'budget.pdf', size: '184 KB' },
          { name: 'x-ray.png', size: '1.2 MB' }
        ]}
        author="Camila Rocha"
        time="2026-03-12T09:12"
      >
        Here are the files.
      </ChatMessage>
    </div>
  )
}
