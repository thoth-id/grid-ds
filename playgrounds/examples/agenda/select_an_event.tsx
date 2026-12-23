import { Agenda } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const EVENTS = [
  { end: '2026-03-16T09:30', id: 'e1', location: 'Room 1', start: '2026-03-16T09:00', title: 'Paulo Mendes' },
  { end: '2026-03-16T11:00', id: 'e2', location: 'Room 2', start: '2026-03-16T10:00', title: 'Ana Beatriz Lima' },
  { end: '2026-03-17T10:00', id: 'e3', location: 'Room 1', start: '2026-03-17T09:00', title: 'João Pereira' }
]

export default function SelectAnEvent() {
  const [opened, setOpened] = useState('nothing')

  return (
    <div style={{ height: 320, overflow: 'auto', width: '100%' }}>
      <Agenda events={EVENTS} now="2026-03-16T08:00" onSelect={(event) => setOpened(event.title)} />
      <p style={{ marginTop: 16 }}>Opened: {opened}</p>
    </div>
  )
}
