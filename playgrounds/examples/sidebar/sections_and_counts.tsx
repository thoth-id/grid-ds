import { Sidebar } from '@thoth-dev/grid-ds'

const SECTIONS = [
  {
    items: [
      { active: true, icon: 'inbox', label: 'Orders', badge: 12 },
      { icon: 'mail', label: 'Messages', badge: 3 }
    ],
    label: 'Work'
  },
  {
    items: [
      { icon: 'person', label: 'Members' },
      { icon: 'folder', label: 'Files' }
    ],
    label: 'Workspace'
  }
]

export default function SectionsAndCounts() {
  return (
    <div style={{ height: 320 }}>
      <Sidebar label="Acme" sections={SECTIONS} />
    </div>
  )
}
