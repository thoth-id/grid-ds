import { ScheduleToolbar } from '@thoth-dev/grid-ds'
import { useState } from 'react'
import type { ScheduleViewName } from '@thoth-dev/grid-ds'

export default function OnlyTheViewsYouOffer() {
  const [view, setView] = useState<ScheduleViewName>('day')
  const [date, setDate] = useState('2026-03-18')

  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <ScheduleToolbar
        date={date}
        now="2026-03-18T10:20"
        view={view}
        views={['day', 'week']}
        onDateChange={setDate}
        onViewChange={setView}
      />
    </div>
  )
}
