import { NotificationCenter } from '@thoth-dev/grid-ds'
import { useEffect, useRef, useState } from 'react'
import type { NotificationId, NotificationItem } from '@thoth-dev/grid-ds'

const DAY = 86_400_000

const FIRST: NotificationItem[] = [
  { id: 1, read: true, time: Date.now() - DAY, title: 'Invitation accepted' },
  { id: 2, read: true, time: Date.now() - 2 * DAY, title: 'Report ready' }
]

const OLDER: NotificationItem[] = [
  { id: 3, read: true, time: Date.now() - 8 * DAY, title: 'Invoice paid' },
  { id: 4, read: true, time: Date.now() - 9 * DAY, title: 'Plan renewed' }
]

export default function LoadingMore() {
  const [items, setItems] = useState(FIRST)
  const [loading, setLoading] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const hasMore = items.length === FIRST.length

  useEffect(() => () => clearTimeout(timer.current), [])

  function loadMore() {
    setLoading(true)
    timer.current = setTimeout(() => {
      setItems((current) => [...current, ...OLDER])
      setLoading(false)
    }, 800)
  }

  function mark(id: NotificationId, read: boolean) {
    setItems(items.map((item) => item.id === id ? { ...item, read } : item))
  }

  return (
    <NotificationCenter
      items={items}
      loading={loading}
      onLoadMore={hasMore ? loadMore : undefined}
      onRead={(id) => mark(id, true)}
      onReadAll={() => setItems(items.map((item) => ({ ...item, read: true })))}
      onSelect={(item) => mark(item.id, true)}
      onUnread={(id) => mark(id, false)}
    />
  )
}
