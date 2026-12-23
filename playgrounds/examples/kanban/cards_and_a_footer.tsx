import { Avatar, Badge, Button, Kanban } from '@thoth-dev/grid-ds'
import type { KanbanColumn } from '@thoth-dev/grid-ds'
import { useState } from 'react'

type Card = { id: string, title: string, tag: string, who: string }

const COLUMNS: KanbanColumn<Card>[] = [
  {
    id: 'todo',
    title: 'To do',
    items: [
      {
        id: 'keys',
        title: 'Rotate the API keys',
        tag: 'Ops',
        who: 'Beatriz Souza'
      }
    ]
  },
  {
    id: 'review',
    title: 'Review',
    items: [
      {
        id: 'hooks',
        title: 'Retry webhooks',
        tag: 'API',
        who: 'Lucas Almeida'
      }
    ]
  }
]

export default function CardsAndAFooter() {
  const [columns, setColumns] = useState(COLUMNS)

  function addCard(id: string) {
    setColumns(columns.map((column) => {
      if (column.id !== id) {
        return column
      }

      const count = columns.flatMap((current) => current.items).length
      const card = {
        id: `new-${count}`,
        title: 'New card',
        tag: 'Web',
        who: 'Rafael Lima'
      }

      return { ...column, items: [...column.items, card] }
    }))
  }

  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <Kanban
        columns={columns}
        footer={(column) => (
          <Button
            icon="plus"
            size="sm"
            variant="ghost"
            onClick={() => addCard(String(column.id))}
          >
            Add card
          </Button>
        )}
        renderCard={(card) => (
          <>
            <span>{card.title}</span>
            <span style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Badge>{card.tag}</Badge>
              <Avatar name={card.who} size="sm" />
            </span>
          </>
        )}
        onColumnsChange={setColumns}
      />
    </div>
  )
}
