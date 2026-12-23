import { WeekView } from '@thoth-dev/grid-ds'
import { useState } from 'react'
import type { ScheduleEvent } from '@thoth-dev/grid-ds'

const EVENTS: ScheduleEvent[] = [
  { end: '2026-03-16T10:00', id: 'e1', start: '2026-03-16T09:00', title: 'Paulo Mendes' },
  { end: '2026-03-18T11:00', id: 'e2', start: '2026-03-18T10:00', title: 'Ana Lima' }
]

function toWhen(value: string) {
  return value.replace('T', ' ')
}

export default function MoveAndCreate() {
  const [events, setEvents] = useState(EVENTS)
  const [message, setMessage] = useState('Drag an event, or drag over empty slots.')

  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <WeekView
        date="2026-03-16"
        endHour={13}
        events={events}
        height={360}
        now="2026-03-16T08:30"
        weekStart={1}
        onCreate={(start, end) => {
          setEvents((list) => [...list, { end, id: `new-${list.length}`, start, title: 'New booking' }])
          setMessage(`Created ${toWhen(start)}`)
        }}
        onEventChange={(event, change) => {
          setEvents((list) => list.map((item) => (item.id === event.id ? { ...item, ...change } : item)))
          setMessage(`${event.title} moved to ${toWhen(change.start)}`)
        }}
        onSelect={(event) => setMessage(`Opened ${event.title}`)}
        onSlotClick={(start) => setMessage(`Empty slot at ${toWhen(start)}`)}
      />
      <p style={{ marginTop: 16 }}>{message}</p>
    </div>
  )
}
