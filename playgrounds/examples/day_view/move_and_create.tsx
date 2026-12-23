import { DayView } from '@thoth-dev/grid-ds'
import { useState } from 'react'
import type { ScheduleEvent } from '@thoth-dev/grid-ds'

const RESOURCES = [
  { id: 'camila', name: 'Dr. Camila' },
  { id: 'andre', name: 'Dr. André' }
]

const EVENTS: ScheduleEvent[] = [
  { end: '2026-03-16T10:00', id: 'e1', resourceId: 'camila', start: '2026-03-16T09:00', title: 'Paulo Mendes' },
  { end: '2026-03-16T11:00', id: 'e2', resourceId: 'andre', start: '2026-03-16T10:00', title: 'Ana Lima' }
]

function toTime(value: string) {
  return value.slice(11)
}

export default function MoveAndCreate() {
  const [events, setEvents] = useState(EVENTS)
  const [message, setMessage] = useState('Drag an event, or drag over empty slots.')

  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <DayView
        date="2026-03-16"
        endHour={13}
        events={events}
        height={360}
        now="2026-03-16T08:30"
        resources={RESOURCES}
        onCreate={(start, end, resourceId) => {
          setEvents((list) => [...list, { end, id: `new-${list.length}`, resourceId, start, title: 'New booking' }])
          setMessage(`Created ${toTime(start)} to ${toTime(end)}`)
        }}
        onEventChange={(event, change) => {
          setEvents((list) => list.map((item) => (item.id === event.id ? { ...item, ...change } : item)))
          setMessage(`${event.title} moved to ${toTime(change.start)}`)
        }}
        onSelect={(event) => setMessage(`Opened ${event.title}`)}
        onSlotClick={(start) => setMessage(`Empty slot at ${toTime(start)}`)}
      />
      <p style={{ marginTop: 16 }}>{message}</p>
    </div>
  )
}
