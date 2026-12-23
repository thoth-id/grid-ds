import { Table } from '@thoth-dev/grid-ds'

const ORDERS = Array.from({ length: 20 }, (_, index) => ({
  client: ['Acme Inc', 'North Studio', 'Green House', 'Lima Market'][index % 4],
  id: `PED-${10000 + index}`,
  total: `R$ ${(index + 1) * 125}.00`
}))

export default function StickyHeader() {
  return (
    <div style={{ width: '100%' }}>
      <Table
        caption="Orders"
        columns={[
          { key: 'id', label: 'Order' },
          { key: 'client', label: 'Client' },
          { align: 'right', key: 'total', label: 'Total', numeric: true }
        ]}
        maxHeight={200}
        rows={ORDERS}
        stickyHeader
      />
    </div>
  )
}
