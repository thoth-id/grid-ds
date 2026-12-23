import { SendMatrix } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const ROWS = [
  {
    description: 'Shure SM7B',
    icon: 'mic' as const,
    id: 'mic',
    label: 'Mic',
    level: -14
  },
  {
    description: 'All other apps',
    icon: 'desktop_windows' as const,
    id: 'system',
    label: 'System',
    level: -22
  }
]

const COLUMNS = [
  { icon: 'headphones' as const, id: 'phones', label: 'Phones' },
  { icon: 'podcasts' as const, id: 'stream', label: 'Stream' }
]

const SENDS = {
  mic: { phones: { level: 60, on: true }, stream: { level: 80, on: true } },
  system: { phones: { level: 40, on: true }, stream: { level: 30, on: false } }
}

export default function SourcesToMixes() {
  const [hidden, setHidden] = useState<string[]>([])
  const [master, setMaster] = useState<Record<string, number>>({
    phones: 70,
    stream: 90
  })
  const columns = COLUMNS.map((column) => {
    return { ...column, hidden: hidden.includes(column.id) }
  })

  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <SendMatrix
        columns={columns}
        defaultValue={SENDS}
        label="Sends"
        master={master}
        rows={ROWS}
        onHiddenChange={(id, isHidden) => {
          const others = hidden.filter((item) => item !== id)

          setHidden(isHidden ? [...others, id] : others)
        }}
        onMasterChange={setMaster}
      />
    </div>
  )
}
