import { WeekView } from '@thoth-dev/grid-ds'

const EVENTS = [
  { end: '2026-03-16T10:30', id: 'e1', location: 'Room 1', start: '2026-03-16T09:00', title: 'Paulo Mendes' },
  { end: '2026-03-18T12:00', id: 'e2', location: 'Room 2', start: '2026-03-18T10:30', title: 'Ana Lima' }
]

export default function CustomEventContent() {
  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <WeekView
        date="2026-03-16"
        endHour={14}
        events={EVENTS}
        height={360}
        now="2026-03-16T08:30"
        readOnly
        renderEvent={(event) => (
          <>
            <strong>{event.location}</strong>
            <span>{event.title}</span>
          </>
        )}
        weekStart={1}
      />
    </div>
  )
}
