import { Avatar, Badge, List } from '@thoth-dev/grid-ds'

export default function People() {
  return (
    <div style={{ maxWidth: 480, width: '100%' }}>
      <List label="Members">
        <List.Row description="ana@acme.com" title="Ana Souza">
          <List.Leading>
            <Avatar name="Ana Souza" />
          </List.Leading>
          <List.Trailing>
            <Badge>Owner</Badge>
          </List.Trailing>
        </List.Row>
        <List.Row description="bruno@acme.com" title="Bruno Lima">
          <List.Leading>
            <Avatar name="Bruno Lima" />
          </List.Leading>
          <List.Trailing>
            <Badge tone="warning">Invited</Badge>
          </List.Trailing>
        </List.Row>
      </List>
    </div>
  )
}
