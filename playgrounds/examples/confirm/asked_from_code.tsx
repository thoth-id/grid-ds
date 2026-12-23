import { Button, Confirm } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function AskedFromCode() {
  const [status, setStatus] = useState('report.pdf is in the project.')

  async function remove() {
    const isConfirmed = await Confirm.ask({
      actionLabel: 'Delete file',
      description: 'report.pdf cannot be restored.',
      destructive: true,
      title: 'Delete file?'
    })

    setStatus(isConfirmed ? 'report.pdf was deleted.' : 'report.pdf was kept.')
  }

  async function explain() {
    await Confirm.alert({ description: 'You will get an email when it is ready.', title: 'Export started' })
    setStatus('The export is running.')
  }

  return (
    <div style={{ display: 'grid', gap: 12, justifyItems: 'center' }}>
      <div style={{ display: 'flex', gap: 12 }}>
        <Button tone="danger" onClick={remove}>Delete file</Button>
        <Button onClick={explain}>Export</Button>
      </div>
      <span>{status}</span>
    </div>
  )
}
