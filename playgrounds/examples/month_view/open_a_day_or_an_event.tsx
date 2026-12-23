import { MonthView } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const EVENTS = [
  { id: 'e1', start: '2026-03-04T09:00', title: 'Paulo Mendes' },
  { id: 'e2', start: '2026-03-18T10:00', title: 'Ana Lima' }
]

export default function OpenADayOrAnEvent() {
  const [message, setMessage] = useState('Press a day number or an event.')

  return (
    <div style={{ height: 600, overflow: 'auto', width: '100%' }}>
      <MonthView
        date="2026-03-01"
        events={EVENTS}
        now="2026-03-18T12:00"
        onDayClick={(date) => setMessage(`Day ${date}`)}
        onSelect={(event) => setMessage(`Opened ${event.title}`)}
      />
      <p style={{ marginTop: 16 }}>{message}</p>
    </div>
  )
}
