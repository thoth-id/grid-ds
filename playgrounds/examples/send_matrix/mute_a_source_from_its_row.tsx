import { SendMatrix, Toggle } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const ROWS = [
  { id: 'mic', label: 'Mic' },
  { id: 'music', label: 'Music' }
]

const COLUMNS = [{ id: 'stream', label: 'Stream' }]

const SENDS = {
  mic: { stream: { level: 80, on: true } },
  music: { stream: { level: 35, on: true } }
}

export default function MuteASourceFromItsRow() {
  const [hidden, setHidden] = useState<string[]>([])
  const [muted, setMuted] = useState<string[]>(['music'])
  const rows = ROWS.map((row) => ({ ...row, muted: muted.includes(row.id) }))
  const columns = COLUMNS.map((column) => {
    return { ...column, hidden: hidden.includes(column.id) }
  })

  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <SendMatrix
        columns={columns}
        defaultValue={SENDS}
        label="Stream sends"
        rowActions={(row) => (
          <Toggle
            aria-label={`Mute ${row.label}`}
            icon="volume_off"
            pressed={muted.includes(row.id)}
            size="sm"
            onPressedChange={(isOn) => {
              const others = muted.filter((id) => id !== row.id)

              setMuted(isOn ? [...others, row.id] : others)
            }}
          />
        )}
        rows={rows}
        onHiddenChange={(id, isHidden) => {
          const others = hidden.filter((item) => item !== id)

          setHidden(isHidden ? [...others, id] : others)
        }}
      />
    </div>
  )
}
