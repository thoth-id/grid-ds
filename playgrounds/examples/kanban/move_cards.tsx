import { Kanban } from '@thoth-dev/grid-ds'
import type { KanbanColumn } from '@thoth-dev/grid-ds'
import { useState } from 'react'

type Card = { id: string, title: string }

const COLUMNS: KanbanColumn<Card>[] = [
  {
    id: 'todo',
    title: 'To do',
    items: [
      { id: 'pricing', title: 'Update the pricing page' },
      { id: 'changelog', title: 'Write the changelog' }
    ]
  },
  {
    id: 'doing',
    title: 'In progress',
    items: [{ id: 'invoices', title: 'Migrate invoices' }]
  },
  { id: 'done', title: 'Done', items: [] }
]

export default function MoveCards() {
  const [columns, setColumns] = useState(COLUMNS)
  const [last, setLast] = useState('nothing')

  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <Kanban
        columns={columns}
        onColumnsChange={(next, move) => {
          setColumns(next)
          setLast(`${move.itemId} to ${move.to.column}`)
        }}
      />
      <p style={{ marginTop: 16 }}>Last move: {last}</p>
    </div>
  )
}
