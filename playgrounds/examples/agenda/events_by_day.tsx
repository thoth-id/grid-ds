import { Agenda } from '@thoth-dev/grid-ds'

const RESOURCES = [
  { id: 'camila', name: 'Dr. Camila Rocha' },
  { id: 'andre', name: 'Dr. André Souza' }
]

const EVENTS = [
  { end: '2026-03-16T09:30', id: 'e1', resourceId: 'camila', start: '2026-03-16T09:00', title: 'Paulo Mendes' },
  {
    end: '2026-03-16T11:00',
    id: 'e2',
    location: 'Room 2',
    resourceId: 'andre',
    start: '2026-03-16T10:00',
    title: 'Ana Beatriz Lima',
    tone: 'warning' as const
  },
  { allDay: true, id: 'e3', start: '2026-03-17', title: 'Dental congress' },
  {
    end: '2026-03-17T15:00',
    id: 'e4',
    resourceId: 'camila',
    start: '2026-03-17T14:00',
    title: 'João Pereira',
    tone: 'danger' as const
  }
]

export default function EventsByDay() {
  return (
    <div style={{ height: 360, overflow: 'auto', width: '100%' }}>
      <Agenda events={EVENTS} now="2026-03-16T08:00" resources={RESOURCES} />
    </div>
  )
}
