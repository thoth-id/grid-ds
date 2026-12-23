import { Badge, List } from '@thoth-dev/grid-ds'

export default function InAList() {
  return (
    <div style={{ maxWidth: 480, width: '100%' }}>
      <List
        items={[
          { description: 'Acme Inc', title: 'Invoice 0042', trailing: <Badge tone="success">Paid</Badge> },
          { description: 'North Studio', title: 'Invoice 0043', trailing: <Badge tone="danger">Overdue</Badge> }
        ]}
        label="Invoices"
      />
    </div>
  )
}
