import { Pagination, Table } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const INVOICES = [
  { client: 'Acme Inc', id: '0042', total: 'R$ 1,240.00' },
  { client: 'North Studio', id: '0043', total: 'R$ 860.00' },
  { client: 'Green House', id: '0044', total: 'R$ 2,315.50' },
  { client: 'Pixel & Co', id: '0045', total: 'R$ 410.00' },
  { client: 'Sun Books', id: '0046', total: 'R$ 975.00' },
  { client: 'Lima Market', id: '0047', total: 'R$ 1,580.00' }
]

const PAGE_SIZE = 2

export default function UnderATable() {
  const [page, setPage] = useState(1)

  return (
    <div style={{ display: 'grid', gap: 12, width: '100%' }}>
      <Table
        caption="Invoices"
        columns={[
          { key: 'id', label: 'Invoice' },
          { key: 'client', label: 'Client' },
          { align: 'right', key: 'total', label: 'Total', numeric: true }
        ]}
        rows={INVOICES.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)}
      />
      <div style={{ justifySelf: 'end' }}>
        <Pagination page={page} pageCount={INVOICES.length / PAGE_SIZE} onPageChange={setPage} />
      </div>
    </div>
  )
}
