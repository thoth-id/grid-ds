import { NotificationBell } from '@thoth-dev/grid-ds'

export default function UnreadCounts() {
  return (
    <div style={{ display: 'flex', gap: 24 }}>
      <NotificationBell count={0} />
      <NotificationBell count={1} />
      <NotificationBell count={7} />
      <NotificationBell count={128} />
    </div>
  )
}
