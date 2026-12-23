import { MonthView } from '@thoth-dev/grid-ds'

const EVENTS = [
  { id: 'e1', start: '2026-03-04T09:00', title: 'Paulo Mendes' },
  { id: 'e2', start: '2026-03-10T10:00', title: 'Ana Lima', tone: 'warning' as const },
  { allDay: true, end: '2026-03-13', id: 'e3', start: '2026-03-11', title: 'Congress' },
  { id: 'e4', start: '2026-03-18T08:30', title: 'Renato Dias' },
  { id: 'e5', start: '2026-03-18T09:30', title: 'João Pereira', tone: 'danger' as const },
  { id: 'e6', start: '2026-03-18T11:00', title: 'Fernanda Costa' },
  { id: 'e7', start: '2026-03-18T14:00', title: 'Marina Alves' }
]

export default function EventsInAMonth() {
  return (
    <div style={{ height: 600, overflow: 'auto', width: '100%' }}>
      <MonthView date="2026-03-01" events={EVENTS} now="2026-03-18T12:00" />
    </div>
  )
}
