import { DayView } from '@thoth-dev/grid-ds'

const EVENTS = [
  { end: '2026-03-16T09:45', id: 'e1', start: '2026-03-16T09:15', title: 'Paulo Mendes' },
  { allDay: true, id: 'e2', start: '2026-03-16', title: 'Equipment check' }
]

export default function HoursAndSlots() {
  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <DayView
        date="2026-03-16"
        endHour={13}
        events={EVENTS}
        height={360}
        now="2026-03-16T10:10"
        readOnly
        slot={15}
        startHour={8}
        workEnd={12}
        workStart={9}
      />
    </div>
  )
}
