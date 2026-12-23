import { Agenda, ScheduleToolbar } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const EVENTS = [
  { id: 'e1', start: '2026-03-16T09:00', title: 'Paulo Mendes' },
  { id: 'e2', start: '2026-03-19T11:00', title: 'Ana Lima' },
  { id: 'e3', start: '2026-03-24T10:00', title: 'Renato Dias' }
]

export default function AgendaPages() {
  const [date, setDate] = useState('2026-03-16')

  return (
    <div style={{ display: 'grid', gap: 12, minWidth: 0, width: '100%' }}>
      <ScheduleToolbar
        agendaDays={7}
        date={date}
        now="2026-03-16T08:00"
        view="agenda"
        views={['agenda']}
        onDateChange={setDate}
      />
      <div style={{ height: 240, overflow: 'auto' }}>
        <Agenda date={date} days={7} events={EVENTS} now="2026-03-16T08:00" />
      </div>
    </div>
  )
}
