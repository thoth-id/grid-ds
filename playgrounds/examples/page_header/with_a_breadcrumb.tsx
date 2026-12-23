import { Badge, PageHeader } from '@thoth-dev/grid-ds'

export default function WithABreadcrumb() {
  return (
    <div style={{ width: '100%' }}>
      <PageHeader
        breadcrumb={[
          { href: '#PageHeader', label: 'Orders' },
          { href: '#PageHeader', label: 'December' },
          { label: 'Order 1042' }
        ]}
      >
        <PageHeader.Title>Order 1042</PageHeader.Title>
        <PageHeader.Actions>
          <Badge tone="success">Paid</Badge>
        </PageHeader.Actions>
      </PageHeader>
    </div>
  )
}
