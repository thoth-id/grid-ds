import { TabBar } from '@thoth-dev/grid-ds'

const ITEMS = [
  { icon: 'home', label: 'Home', value: 'home' },
  { badge: 3, badgeLabel: '3 unread messages', icon: 'mail', label: 'Messages', value: 'messages' },
  { badge: 120, icon: 'notifications', label: 'Alerts', value: 'alerts' }
] as const

export default function WithBadges() {
  return (
    <div style={{ border: '1px solid var(--gds-line)', width: 360 }}>
      <TabBar fixed={false} items={[...ITEMS]} />
    </div>
  )
}
