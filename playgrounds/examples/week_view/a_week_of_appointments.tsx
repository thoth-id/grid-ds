import { WeekView } from '@thoth-dev/grid-ds'

const EVENTS = [
  { end: '2026-03-16T10:00', id: 'e1', start: '2026-03-16T09:00', title: 'Paulo Mendes' },
  { end: '2026-03-17T11:00', id: 'e2', start: '2026-03-17T09:30', title: 'Ana Lima', tone: 'warning' as const },
  { end: '2026-03-17T11:30', id: 'e3', start: '2026-03-17T10:00', title: 'Renato Dias' },
  { end: '2026-03-19T12:00', id: 'e4', start: '2026-03-19T11:00', title: 'João Pereira', tone: 'danger' as const },
  { allDay: true, end: '2026-03-20', id: 'e5', start: '2026-03-18', title: 'Dental congress' }
]

export default function AWeekOfAppointments() {
  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <WeekView
        date="2026-03-16"
        endHour={14}
        events={EVENTS}
        height={360}
        now="2026-03-18T10:20"
        weekStart={1}
      />
    </div>
  )
}
