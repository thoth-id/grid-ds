import { Button, LogView } from '@thoth-dev/grid-ds'
import { useEffect, useState } from 'react'

const FIRST = Array.from({ length: 8 }, (_, index) => ({ id: index + 1, text: `GET /api/items/${index + 1} 200` }))

export default function ALiveStream() {
  const [entries, setEntries] = useState(FIRST)
  const [isLive, setLive] = useState(false)

  useEffect(() => {
    if (!isLive) {
      return
    }

    const id = setInterval(() => {
      setEntries((list) => {
        const next = list[list.length - 1].id + 1

        return [...list, { id: next, text: `GET /api/items/${next} 200` }].slice(-500)
      })
    }, 500)

    return () => clearInterval(id)
  }, [isLive])

  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <Button onClick={() => setLive(!isLive)}>{isLive ? 'Stop' : 'Start'}</Button>
      <div style={{ marginTop: 12 }}>
        <LogView entries={entries} height={220} label="Requests" />
      </div>
    </div>
  )
}
