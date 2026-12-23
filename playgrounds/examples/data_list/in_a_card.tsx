import { Card, DataList } from '@thoth-dev/grid-ds'

export default function InACard() {
  return (
    <div style={{ maxWidth: 420, width: '100%' }}>
      <Card>
        <Card.Header>
          <Card.Title>Invoice 4821</Card.Title>
        </Card.Header>
        <Card.Content>
          <DataList
            items={[
              { label: 'Client', value: 'Acme Inc' },
              { label: 'Total', value: 'R$ 1,240.00' }
            ]}
          />
        </Card.Content>
      </Card>
    </div>
  )
}
