import { Badge, Card, Group } from '@thoth-dev/grid-ds'

export default function MetricTiles() {
  return (
    <div style={{ width: '100%' }}>
      <Group layout="grid" minWidth={180}>
        <Card>
          <Card.Header>
            <Card.Title>Revenue</Card.Title>
          </Card.Header>
          <Card.Content>R$ 48.2k</Card.Content>
        </Card>
        <Card>
          <Card.Header>
            <Card.Title>Customers</Card.Title>
          </Card.Header>
          <Card.Content>1,284</Card.Content>
        </Card>
        <Card>
          <Card.Header>
            <Card.Title>Churn</Card.Title>
            <Card.Actions>
              <Badge tone="danger">+0.4%</Badge>
            </Card.Actions>
          </Card.Header>
          <Card.Content>2.1%</Card.Content>
        </Card>
        <Card>
          <Card.Header>
            <Card.Title>Open tickets</Card.Title>
            <Card.Actions>
              <Badge tone="success">-12</Badge>
            </Card.Actions>
          </Card.Header>
          <Card.Content>37</Card.Content>
        </Card>
      </Group>
    </div>
  )
}
