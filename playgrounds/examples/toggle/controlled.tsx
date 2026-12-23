import { Toggle } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function Controlled() {
  const [isGridShown, setIsGridShown] = useState(true)

  return (
    <>
      <Toggle
        icon="table"
        pressed={isGridShown}
        onPressedChange={setIsGridShown}
      >
        Grid lines
      </Toggle>
      <span>
        {isGridShown ? 'Grid lines are shown' : 'Grid lines are hidden'}
      </span>
    </>
  )
}
