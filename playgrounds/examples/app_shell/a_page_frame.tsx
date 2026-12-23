import { AppShell, Button, PageHeader } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const PAGES = [
  { icon: 'home', label: 'Dashboard' },
  { icon: 'inbox', label: 'Orders' },
  { icon: 'person', label: 'Customers' }
]

export default function APageFrame() {
  const [page, setPage] = useState('Dashboard')
  const items = PAGES.map((item) => ({ ...item, active: item.label === page, onClick: () => setPage(item.label) }))

  return (
    <div style={{ border: '1px solid var(--gds-line)', width: '100%' }}>
      <AppShell breadcrumb={[{ label: 'Acme' }, { label: page }]} height={360} sections={[{ items }]}>
        <AppShell.Header>
          <strong>Acme</strong>
        </AppShell.Header>
        <AppShell.Actions>
          <Button icon="plus" variant="primary">New order</Button>
        </AppShell.Actions>
        <AppShell.Content>
          <PageHeader>
            <PageHeader.Title>{page}</PageHeader.Title>
            <PageHeader.Description>Only this area scrolls.</PageHeader.Description>
          </PageHeader>
        </AppShell.Content>
      </AppShell>
    </div>
  )
}
