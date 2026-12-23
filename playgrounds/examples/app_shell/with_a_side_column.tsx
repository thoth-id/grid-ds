import { AppShell } from '@thoth-dev/grid-ds'

const ITEMS = [
  { active: true, icon: 'inbox', label: 'Orders' },
  { icon: 'person', label: 'Customers' }
]

const PATH = [{ label: 'Orders' }, { label: 'Order 1042' }]

export default function WithASideColumn() {
  return (
    <div style={{ border: '1px solid var(--gds-line)', width: '100%' }}>
      <AppShell breadcrumb={PATH} height={320} sections={[{ items: ITEMS }]}>
        <AppShell.Content>
          <div style={{ padding: 24 }}>Order 1042 was paid with Pix.</div>
        </AppShell.Content>
        <AppShell.Aside label="Activity">
          <div style={{ padding: 24 }}>Maria Souza added a note.</div>
        </AppShell.Aside>
      </AppShell>
    </div>
  )
}
