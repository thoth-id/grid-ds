import { DayView } from '@thoth-dev/grid-ds'

const RESOURCES = [
  { id: 'camila', name: 'Dr. Camila', sub: 'Orthodontics' },
  { id: 'andre', name: 'Dr. André', sub: 'Implants' },
  { id: 'marina', name: 'Marina', sub: 'Hygiene' }
]

const EVENTS = [
  { end: '2026-03-16T10:00', id: 'e1', resourceId: 'camila', start: '2026-03-16T09:00', title: 'Paulo Mendes' },
  {
    end: '2026-03-16T11:30',
    id: 'e2',
    resourceId: 'andre',
    start: '2026-03-16T10:00',
    title: 'Ana Beatriz Lima',
    tone: 'warning' as const
  },
  {
    end: '2026-03-16T10:30',
    id: 'e3',
    resourceId: 'marina',
    start: '2026-03-16T09:30',
    title: 'João Pereira',
    tone: 'danger' as const
  }
]

export default function Professionals() {
  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <DayView
        date="2026-03-16"
        endHour={14}
        events={EVENTS}
        height={360}
        now="2026-03-16T11:40"
        resources={RESOURCES}
      />
    </div>
  )
}
