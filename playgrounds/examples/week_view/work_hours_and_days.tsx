import { WeekView } from '@thoth-dev/grid-ds'

const EVENTS = [
  { end: '2026-03-16T11:00', id: 'e1', start: '2026-03-16T10:00', title: 'Paulo Mendes' },
  { end: '2026-03-21T11:00', id: 'e2', start: '2026-03-21T09:00', title: 'Saturday shift' }
]

export default function WorkHoursAndDays() {
  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <WeekView
        allDayRow
        date="2026-03-16"
        endHour={20}
        events={EVENTS}
        height={360}
        now="2026-03-16T09:40"
        slot={60}
        startHour={7}
        weekStart={1}
        workDays={[1, 2, 3, 4, 5]}
        workEnd={18}
        workStart={9}
      />
    </div>
  )
}
