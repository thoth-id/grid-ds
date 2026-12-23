import { ChatThread } from '@thoth-dev/grid-ds'

const MESSAGES = [
  { author: 'Camila Rocha', id: 1, text: 'Is Thursday still good?', time: '2026-03-11T16:40' },
  { author: 'Camila Rocha', id: 2, text: 'I can also do Friday.', time: '2026-03-11T16:42' },
  { id: 3, own: true, status: 'read' as const, text: 'Thursday at 10 is great.', time: '2026-03-12T09:12' },
  {
    attachments: [{ name: 'budget.pdf', size: '184 KB' }],
    author: 'Camila Rocha',
    id: 4,
    text: 'Here is the budget.',
    time: '2026-03-12T09:20'
  }
]

export default function AConversation() {
  return (
    <div style={{ maxWidth: 560, width: '100%' }}>
      <ChatThread height={440} label="Chat with Camila" messages={MESSAGES} />
    </div>
  )
}
