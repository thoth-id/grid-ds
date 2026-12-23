import { Input } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function ControlledValue() {
  const [time, setTime] = useState<string | null>('14:15')

  return (
    <div style={{ display: 'grid', gap: 16, width: 200 }}>
      <Input.Time label="Reminder" value={time} onValueChange={setTime} />
      <span>Chosen: {time ?? 'none'}</span>
    </div>
  )
}
