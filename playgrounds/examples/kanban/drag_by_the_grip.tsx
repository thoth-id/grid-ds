import { Button, Kanban } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const COLUMNS = [
  {
    id: 'open',
    title: 'Open',
    items: [
      { id: 'login', title: 'Login fails on Safari' },
      { id: 'receipt', title: 'Receipt shows the wrong total' }
    ]
  },
  {
    id: 'closed',
    title: 'Closed',
    items: [{ id: 'export', title: 'Export times out' }]
  }
]

export default function DragByTheGrip() {
  const [opened, setOpened] = useState('nothing')

  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <Kanban
        defaultColumns={COLUMNS}
        handle
        renderCard={(card) => (
          <>
            <span>{card.title}</span>
            <div>
              <Button size="sm" onClick={() => setOpened(card.title)}>
                Open the ticket
              </Button>
            </div>
          </>
        )}
      />
      <p style={{ marginTop: 16 }}>Opened: {opened}</p>
    </div>
  )
}
