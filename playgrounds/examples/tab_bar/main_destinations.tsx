import { TabBar } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const ITEMS = [
  { icon: 'home', label: 'Home', value: 'home' },
  { icon: 'inbox', label: 'Orders', value: 'orders' },
  { icon: 'person', label: 'Account', value: 'account' }
] as const

export default function MainDestinations() {
  const [value, setValue] = useState('home')

  return (
    <div style={{ border: '1px solid var(--gds-line)', width: 360 }}>
      <p style={{ height: 120, margin: 0, padding: 16 }}>Screen: {value}</p>
      <TabBar fixed={false} items={[...ITEMS]} value={value} onValueChange={setValue} />
    </div>
  )
}
