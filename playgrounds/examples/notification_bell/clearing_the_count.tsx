import { Button, NotificationBell } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function ClearingTheCount() {
  const [count, setCount] = useState(3)

  return (
    <div style={{ alignItems: 'center', display: 'flex', gap: 24 }}>
      <NotificationBell count={count} onClick={() => setCount(0)} />
      <Button onClick={() => setCount(count + 1)}>Add a notification</Button>
    </div>
  )
}
