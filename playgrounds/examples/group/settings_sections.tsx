import { Button, Card, Group } from '@thoth-dev/grid-ds'

export default function SettingsSections() {
  return (
    <div style={{ width: '100%' }}>
      <Group layout="grid" minWidth={220}>
        <Card>
          <Card.Header>
            <Card.Title>Profile</Card.Title>
            <Card.Description>Your name and photo</Card.Description>
          </Card.Header>
          <Card.Footer>
            <Button>Edit profile</Button>
          </Card.Footer>
        </Card>
        <Card>
          <Card.Header>
            <Card.Title>Billing</Card.Title>
            <Card.Description>Plan and invoices</Card.Description>
          </Card.Header>
          <Card.Footer>
            <Button>Manage billing</Button>
          </Card.Footer>
        </Card>
        <Card>
          <Card.Header>
            <Card.Title>Team</Card.Title>
            <Card.Description>Members and roles</Card.Description>
          </Card.Header>
          <Card.Footer>
            <Button>Invite people</Button>
          </Card.Footer>
        </Card>
      </Group>
    </div>
  )
}
