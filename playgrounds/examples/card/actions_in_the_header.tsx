import { Badge, Card } from '@thoth-dev/grid-ds'

export default function ActionsInTheHeader() {
  return (
    <div style={{ maxWidth: 360, width: '100%' }}>
      <Card>
        <Card.Header>
          <Card.Title>Team members</Card.Title>
          <Card.Description>4 of 5 seats used</Card.Description>
          <Card.Actions>
            <Badge tone="warning">Almost full</Badge>
          </Card.Actions>
        </Card.Header>
        <Card.Content>Ana, Bruno, Carla and Diego.</Card.Content>
      </Card>
    </div>
  )
}
