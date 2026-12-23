import { Button, Card } from '@thoth-dev/grid-ds'

export default function WithAFooter() {
  return (
    <div style={{ maxWidth: 360, width: '100%' }}>
      <Card>
        <Card.Header>
          <Card.Title>Monthly usage</Card.Title>
          <Card.Description>1 to 31 December</Card.Description>
        </Card.Header>
        <Card.Content>8.2 GB of 10 GB</Card.Content>
        <Card.Footer>
          <Button variant="primary">Upgrade</Button>
        </Card.Footer>
      </Card>
    </div>
  )
}
