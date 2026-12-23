import { Avatar, List } from '@thoth-dev/grid-ds'

export default function InAList() {
  return (
    <div style={{ maxWidth: 420, width: '100%' }}>
      <List label="Team">
        <List.Row description="Design" title="Carla Dias">
          <List.Leading>
            <Avatar name="Carla Dias" />
          </List.Leading>
        </List.Row>
        <List.Row description="Support" title="Diego Rocha">
          <List.Leading>
            <Avatar name="Diego Rocha" />
          </List.Leading>
        </List.Row>
      </List>
    </div>
  )
}
