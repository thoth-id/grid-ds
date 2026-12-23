import { Table } from '@thoth-dev/grid-ds'

const INVOICES = [
  { amount: 1240, client: 'North Studio', id: '0042', total: 'R$ 1,240.00' },
  { amount: 860, client: 'Acme Inc', id: '0043', total: 'R$ 860.00' },
  { amount: 2315.5, client: 'Green House', id: '0044', total: 'R$ 2,315.50' }
]

export default function Sorting() {
  return (
    <div style={{ width: '100%' }}>
      <Table
        caption="Invoices"
        columns={[
          { key: 'id', label: 'Invoice' },
          { key: 'client', label: 'Client', sortable: true },
          {
            align: 'right',
            key: 'total',
            label: 'Total',
            numeric: true,
            sortable: true,
            sortValue: (row) => row.amount
          }
        ]}
        defaultSort={{ dir: 'asc', key: 'client' }}
        rows={INVOICES}
      />
    </div>
  )
}
