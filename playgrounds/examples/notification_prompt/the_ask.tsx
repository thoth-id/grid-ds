import { Button, NotificationPrompt } from '@thoth-dev/grid-ds'
import { useState } from 'react'
import type { NotificationPromptState } from '@thoth-dev/grid-ds'

export default function TheAsk() {
  const [state, setState] = useState<NotificationPromptState>('default')
  const [round, setRound] = useState(0)

  function reset() {
    setState('default')
    setRound(round + 1)
  }

  return (
    <div style={{ display: 'grid', gap: 16, maxWidth: 390, width: '100%' }}>
      <NotificationPrompt
        key={round}
        state={state}
        description="Get a notice when your order ships."
        onPermission={setState}
      />
      <Button onClick={reset}>Start over</Button>
    </div>
  )
}
