import { IconButton, List } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function ActionsOnARow() {
  const [last, setLast] = useState('nothing')

  return (
    <div style={{ maxWidth: 480, width: '100%' }}>
      <List label="Notes">
        <List.Row
          description="12 notes, last edited yesterday"
          icon="description"
          title="Saved notes"
          onClick={() => setLast('Open')}
        >
          <List.Actions>
            <IconButton aria-label="Edit saved notes" icon="edit" size="sm" variant="ghost" onClick={() => setLast('Edit')} />
            <IconButton
              aria-label="Delete saved notes"
              icon="delete"
              size="sm"
              tone="danger"
              variant="ghost"
              onClick={() => setLast('Delete')}
            />
          </List.Actions>
        </List.Row>
      </List>
      <p style={{ marginTop: 16 }}>Last action: {last}</p>
    </div>
  )
}
