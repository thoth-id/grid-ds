import { Button, Popover } from '@thoth-dev/grid-ds'
import { useRef } from 'react'
import type { OpenHandle } from '@thoth-dev/grid-ds'

export default function ClosedFromCode() {
  const popover = useRef<OpenHandle>(null)

  return (
    <Popover ref={popover} label="Storage">
      <Popover.Trigger>
        <Button>Storage</Button>
      </Popover.Trigger>
      <Popover.Content>
        <div style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
          <span>8 GB of 10 GB used.</span>
          <Button size="sm" onClick={() => popover.current?.close()}>Got it</Button>
        </div>
      </Popover.Content>
    </Popover>
  )
}
