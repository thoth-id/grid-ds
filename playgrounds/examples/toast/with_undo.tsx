import { Button, Toast } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function WithUndo() {
  const [status, setStatus] = useState('report.pdf is in the inbox.')

  function archive() {
    let isUndone = false

    setStatus('report.pdf is about to be archived.')
    Toast.show({
      action: {
        label: 'Undo',
        onClick: () => {
          isUndone = true
        }
      },
      title: 'File archived',
      onClose: () => setStatus(isUndone ? 'report.pdf is in the inbox.' : 'report.pdf was archived.')
    })
  }

  return (
    <div style={{ display: 'grid', gap: 12, justifyItems: 'center' }}>
      <Button onClick={archive}>Archive</Button>
      <span>{status}</span>
    </div>
  )
}
