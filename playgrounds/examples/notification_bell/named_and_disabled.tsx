import { NotificationBell } from '@thoth-dev/grid-ds'

export default function NamedAndDisabled() {
  return (
    <div style={{ display: 'flex', gap: 24 }}>
      <NotificationBell count={2} label="Billing alerts, 2 unread" />
      <NotificationBell disabled />
    </div>
  )
}
