import { HoldButton } from '@thoth-dev/grid-ds'
import type { HoldButtonHow } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function PushToTalk() {
  const [isLive, setIsLive] = useState(false)
  const [last, setLast] = useState<HoldButtonHow>()

  function onPressedChange(pressed: boolean, how: HoldButtonHow) {
    setIsLive(pressed)
    setLast(how)
  }

  return (
    <div style={{ display: 'grid', gap: 8, justifyItems: 'center' }}>
      <HoldButton
        icon="mic"
        pressed={isLive}
        pressedIcon="graphic_eq"
        onPressedChange={onPressedChange}
      >
        Talk
      </HoldButton>
      <span>{isLive ? 'Live' : 'Muted'}, last change: {last ?? 'none'}</span>
      <span>Hold Space or Enter to talk. A quick press latches it.</span>
    </div>
  )
}
