import { Sidebar } from '@thoth-dev/grid-ds'

const ITEMS = [
  { active: true, icon: 'home', label: 'Dashboard', shortcut: 'G D' },
  { icon: 'inbox', label: 'Orders', shortcut: 'G O' },
  { icon: 'person', label: 'Customers', shortcut: 'G C' }
]

export default function KeyboardShortcuts() {
  return (
    <div style={{ height: 240 }}>
      <Sidebar sections={[{ items: ITEMS }]} />
    </div>
  )
}
