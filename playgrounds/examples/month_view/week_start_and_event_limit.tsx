import { MonthView } from '@thoth-dev/grid-ds'

const EVENTS = [
  { id: 'e1', start: '2026-03-18T08:30', title: 'Renato Dias' },
  { id: 'e2', start: '2026-03-18T09:30', title: 'João Pereira' },
  { id: 'e3', start: '2026-03-18T11:00', title: 'Fernanda Costa' }
]

export default function WeekStartAndEventLimit() {
  return (
    <div style={{ height: 680, overflow: 'auto', width: '100%' }}>
      <MonthView date="2026-03-01" events={EVENTS} maxEvents={2} now="2026-03-18T12:00" weekStart={1} />
    </div>
  )
}
