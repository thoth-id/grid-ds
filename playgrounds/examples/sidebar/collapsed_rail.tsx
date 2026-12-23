import { Sidebar } from '@thoth-dev/grid-ds'

const SECTIONS = [
  {
    items: [
      { active: true, icon: 'home', label: 'Dashboard' },
      { badge: 12, icon: 'inbox', label: 'Orders' }
    ]
  },
  { items: [{ icon: 'person', label: 'Members' }], label: 'Workspace' }
]

export default function CollapsedRail() {
  return (
    <div style={{ height: 320 }}>
      <Sidebar defaultCollapsed label="Acme" sections={SECTIONS} showCollapseToggle />
    </div>
  )
}
