import { Input } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function ControlledValue() {
  const [date, setDate] = useState<string | null>('2026-12-18')

  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Date label="Review" value={date} onValueChange={setDate} />
      <span>Chosen: {date ?? 'none'}</span>
    </div>
  )
}
