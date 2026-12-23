import { TabBar } from '@thoth-dev/grid-ds'

const ITEMS = [
  { icon: 'home', label: 'Home', value: 'home' },
  { icon: 'inbox', label: 'Orders', value: 'orders' },
  { disabled: true, icon: 'person', label: 'Account', value: 'account' }
] as const

export default function ADisabledItem() {
  return (
    <div style={{ border: '1px solid var(--gds-line)', width: 360 }}>
      <TabBar fixed={false} items={[...ITEMS]} />
    </div>
  )
}
