import { Input } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function ControlledValue() {
  const [isPublic, setIsPublic] = useState(false)

  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Switch label="Public profile" value={isPublic} onValueChange={setIsPublic} />
      <span>{isPublic ? 'Anyone can see it.' : 'Only your team can see it.'}</span>
    </div>
  )
}
