import { Anchor, Button } from '@thoth-dev/grid-ds'
import type { OpenHandle } from '@thoth-dev/grid-ds'
import { useRef, useState } from 'react'

const STATUSES = ['Available', 'Busy', 'Away']

export default function StatusPicker() {
  const panel = useRef<OpenHandle>(null)
  const [status, setStatus] = useState('Available')

  function pick(next: string) {
    setStatus(next)
    panel.current?.close()
  }

  return (
    <Anchor ref={panel}>
      <Anchor.Trigger>
        <Button>Status: {status}</Button>
      </Anchor.Trigger>
      <Anchor.Content
        label="Status"
        role="dialog"
        style={{
          display: 'grid',
          width: 180,
          padding: 8,
          border: '1px solid var(--gds-line-strong)',
          background: 'var(--gds-bg)'
        }}
      >
        {STATUSES.map((item) => (
          <Button key={item} variant="ghost" onClick={() => pick(item)}>
            {item}
          </Button>
        ))}
      </Anchor.Content>
    </Anchor>
  )
}
