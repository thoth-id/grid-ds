import { Button, Table, TableToolbar } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const INVOICES = [
  { client: 'Acme Inc', id: '0042', total: 'R$ 1,240.00' },
  { client: 'North Studio', id: '0043', total: 'R$ 860.00' },
  { client: 'Green House', id: '0044', total: 'R$ 2,315.50' }
]

export default function SelectionAndToolbar() {
  const [search, setSearch] = useState('')
  const rows = INVOICES.filter((row) => row.client.toLowerCase().includes(search.toLowerCase()))

  return (
    <div style={{ width: '100%' }}>
      <Table
        caption="Invoices"
        columns={[
          { key: 'id', label: 'Invoice' },
          { key: 'client', label: 'Client' },
          { align: 'right', key: 'total', label: 'Total', numeric: true }
        ]}
        defaultSelected={['0043']}
        rows={rows}
        selectable
        toolbar={(
          <TableToolbar
            bulkActions={(
              <Button icon="download">Export</Button>
            )}
            search={search}
            searchPlaceholder="Search clients"
            onSearchChange={setSearch}
          />
        )}
      />
    </div>
  )
}
