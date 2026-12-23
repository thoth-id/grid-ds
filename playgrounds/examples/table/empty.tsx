import { Table } from '@thoth-dev/grid-ds'

export default function Empty() {
  return (
    <div style={{ width: '100%' }}>
      <Table
        caption="Invoices"
        columns={[
          { key: 'id', label: 'Invoice' },
          { key: 'client', label: 'Client' },
          { align: 'right', key: 'total', label: 'Total', numeric: true }
        ]}
        rows={[]}
      >
        <Table.Empty>No invoice matches the filters</Table.Empty>
      </Table>
    </div>
  )
}
