import { Agenda } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const EVENTS = [
  { id: 'e1', start: '2026-03-13T09:00', title: 'Last week, not listed' },
  { id: 'e2', start: '2026-03-16T09:00', title: 'Paulo Mendes' },
  { id: 'e3', start: '2026-03-16T10:00', title: 'Ana Beatriz Lima' },
  { id: 'e4', start: '2026-03-17T09:00', title: 'João Pereira' },
  { id: 'e5', start: '2026-03-18T11:00', title: 'Fernanda Costa' },
  { id: 'e6', start: '2026-03-19T15:00', title: 'Renato Dias' }
]

export default function ARangeInPages() {
  const [loads, setLoads] = useState(0)

  return (
    <div style={{ height: 360, overflow: 'auto', width: '100%' }}>
      <Agenda
        date="2026-03-16"
        days={7}
        events={EVENTS}
        now="2026-03-16T08:00"
        pageSize={2}
        onLoadMore={() => setLoads((count) => count + 1)}
      />
      <p style={{ marginTop: 16 }}>Load more pressed: {loads}</p>
    </div>
  )
}
