import { Sidebar } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const PAGES = [
  { icon: 'home', label: 'Dashboard' },
  { icon: 'inbox', label: 'Orders' },
  { icon: 'person', label: 'Customers' },
  { icon: 'settings', label: 'Settings' }
]

export default function HeaderAndFooter() {
  const [page, setPage] = useState('Dashboard')
  const items = PAGES.map((item) => ({ ...item, active: item.label === page, onClick: () => setPage(item.label) }))

  return (
    <div style={{ height: 320 }}>
      <Sidebar sections={[{ items }]}>
        <Sidebar.Header>
          <strong>Acme Ltda.</strong>
        </Sidebar.Header>
        <Sidebar.Footer>Maria Souza</Sidebar.Footer>
      </Sidebar>
    </div>
  )
}
