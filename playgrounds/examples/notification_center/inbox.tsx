import { NotificationCenter } from '@thoth-dev/grid-ds'
import { useState } from 'react'
import type { NotificationId, NotificationItem } from '@thoth-dev/grid-ds'

const MINUTE = 60_000
const DAY = 86_400_000

const ITEMS: NotificationItem[] = [
  {
    body: 'The package arrives by Thursday.',
    icon: 'local_shipping',
    id: 1,
    time: Date.now() - 6 * MINUTE,
    title: 'Order #4821 shipped'
  },
  {
    body: 'Update the payment method.',
    icon: 'error',
    id: 2,
    time: Date.now() - 42 * MINUTE,
    title: 'Payment declined',
    tone: 'danger'
  },
  {
    body: 'The November sales report is ready.',
    icon: 'description',
    id: 3,
    read: true,
    time: Date.now() - 3 * DAY,
    title: 'Report ready'
  }
]

export default function Inbox() {
  const [items, setItems] = useState(ITEMS)

  function mark(id: NotificationId, read: boolean) {
    setItems(items.map((item) => item.id === id ? { ...item, read } : item))
  }

  return (
    <NotificationCenter
      items={items}
      onRead={(id) => mark(id, true)}
      onReadAll={() => setItems(items.map((item) => ({ ...item, read: true })))}
      onSelect={(item) => mark(item.id, true)}
      onUnread={(id) => mark(id, false)}
    />
  )
}
