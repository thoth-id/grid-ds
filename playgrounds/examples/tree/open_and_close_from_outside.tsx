import { Button, Group, Tree } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const ITEMS = [
  {
    children: [
      { id: 'clients/acme', label: 'Acme Inc' },
      { id: 'clients/north', label: 'North Studio' }
    ],
    id: 'clients',
    label: 'Clients'
  },
  { children: [{ id: 'invoices/0042', label: '0042' }], id: 'invoices', label: 'Invoices' }
]

export default function OpenAndCloseFromOutside() {
  const [expanded, setExpanded] = useState<(string | number)[]>(['clients'])

  return (
    <div style={{ display: 'grid', gap: 12, maxWidth: 320, width: '100%' }}>
      <Group label="Folders">
        <Button onClick={() => setExpanded(['clients', 'invoices'])}>Open all</Button>
        <Button onClick={() => setExpanded([])}>Close all</Button>
      </Group>
      <div style={{ border: '1px solid var(--gds-line)' }}>
        <Tree expanded={expanded} items={ITEMS} label="Records" onExpandedChange={setExpanded} />
      </div>
    </div>
  )
}
