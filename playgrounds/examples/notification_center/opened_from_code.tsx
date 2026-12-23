import { Button, NotificationCenter } from '@thoth-dev/grid-ds'
import { useRef, useState } from 'react'
import type { NotificationId, NotificationItem, OpenHandle } from '@thoth-dev/grid-ds'

const ITEMS: NotificationItem[] = [
  { id: 1, time: Date.now() - 60_000, title: 'Export finished' }
]

export default function OpenedFromCode() {
  const center = useRef<OpenHandle>(null)
  const [items, setItems] = useState(ITEMS)

  function mark(id: NotificationId, read: boolean) {
    setItems(items.map((item) => item.id === id ? { ...item, read } : item))
  }

  return (
    <div style={{ alignItems: 'center', display: 'flex', gap: 24 }}>
      <NotificationCenter
        ref={center}
        items={items}
        onRead={(id) => mark(id, true)}
        onReadAll={() => setItems(items.map((item) => ({ ...item, read: true })))}
        onSelect={(item) => mark(item.id, true)}
        onUnread={(id) => mark(id, false)}
      />
      <Button onClick={() => center.current?.open()}>Show notifications</Button>
    </div>
  )
}
