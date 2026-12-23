import { Badge, DataList } from '@thoth-dev/grid-ds'

export default function BadgesAndFigures() {
  return (
    <div style={{ maxWidth: 420, width: '100%' }}>
      <DataList
        items={[
          { label: 'Status', value: <Badge dot tone="success">Paid</Badge> },
          { label: 'Issued', value: '01 Dec 2026' },
          { label: 'Total', value: 'R$ 1,240.00' }
        ]}
      />
    </div>
  )
}
