import { AppShell, PageHeader } from '@thoth-dev/grid-ds'

const SECTIONS = [
  {
    items: [
      { active: true, icon: 'home', label: 'Dashboard' },
      { badge: 12, icon: 'inbox', label: 'Orders' },
      { icon: 'person', label: 'Customers' }
    ]
  }
]

export default function CollapsedSidebar() {
  return (
    <div style={{ border: '1px solid var(--gds-line)', width: '100%' }}>
      <AppShell
        breadcrumb={[{ label: 'Acme' }, { label: 'Dashboard' }]}
        defaultCollapsed
        height={320}
        sections={SECTIONS}
        showCollapseToggle
      >
        <AppShell.Content>
          <PageHeader>
            <PageHeader.Title>Dashboard</PageHeader.Title>
            <PageHeader.Description>The button at the bottom opens the sidebar.</PageHeader.Description>
          </PageHeader>
        </AppShell.Content>
      </AppShell>
    </div>
  )
}
