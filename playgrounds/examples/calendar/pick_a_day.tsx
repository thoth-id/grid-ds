import { Calendar } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function PickADay() {
  const [day, setDay] = useState('2026-12-18')

  return (
    <div style={{ display: 'grid', gap: 16, justifyItems: 'start' }}>
      <Calendar value={day} onValueChange={setDay} />
      <span>Chosen: {day}</span>
    </div>
  )
}
