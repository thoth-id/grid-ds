import { Agenda, DayView, MonthView, ScheduleToolbar, WeekView } from '@thoth-dev/grid-ds'
import { useState } from 'react'
import type { ScheduleViewName } from '@thoth-dev/grid-ds'

const NOW = '2026-03-18T10:20'

const EVENTS = [
  { end: '2026-03-18T10:00', id: 'e1', start: '2026-03-18T09:00', title: 'Paulo Mendes' },
  { end: '2026-03-19T12:00', id: 'e2', start: '2026-03-19T11:00', title: 'Ana Lima' }
]

export default function DrivesTheView() {
  const [view, setView] = useState<ScheduleViewName>('week')
  const [date, setDate] = useState('2026-03-18')
  const shared = { date, events: EVENTS, now: NOW }

  return (
    <div style={{ display: 'grid', gap: 12, minWidth: 0, width: '100%' }}>
      <ScheduleToolbar
        date={date}
        now={NOW}
        view={view}
        weekStart={1}
        onDateChange={setDate}
        onViewChange={setView}
      />
      <div style={{ height: 360, overflow: 'auto' }}>
        {view === 'day' && <DayView {...shared} />}
        {view === 'week' && <WeekView {...shared} weekStart={1} />}
        {view === 'month' && <MonthView {...shared} weekStart={1} />}
        {view === 'agenda' && <Agenda {...shared} days={14} />}
      </div>
    </div>
  )
}
