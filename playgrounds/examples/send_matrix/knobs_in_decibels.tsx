import { SendMatrix } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const ROWS = [
  { id: 'host', label: 'Host' },
  { id: 'guest', label: 'Guest' }
]

const COLUMNS = [
  { id: 'monitor', label: 'Monitor' },
  { id: 'record', label: 'Record' }
]

const SENDS = {
  guest: { monitor: { level: -12, on: true }, record: { level: 0, on: true } },
  host: { monitor: { level: -6, on: true }, record: { level: 0, on: true } }
}

export default function KnobsInDecibels() {
  const [hidden, setHidden] = useState<string[]>([])
  const columns = COLUMNS.map((column) => {
    return { ...column, hidden: hidden.includes(column.id) }
  })

  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <SendMatrix
        columns={columns}
        control="knob"
        defaultValue={SENDS}
        label="Monitor sends"
        rows={ROWS}
        unit="db"
        onHiddenChange={(id, isHidden) => {
          const others = hidden.filter((item) => item !== id)

          setHidden(isHidden ? [...others, id] : others)
        }}
      />
    </div>
  )
}
