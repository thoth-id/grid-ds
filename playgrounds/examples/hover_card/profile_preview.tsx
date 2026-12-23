import { Avatar, Badge, Button, HoverCard } from '@thoth-dev/grid-ds'

export default function ProfilePreview() {
  return (
    <HoverCard>
      <HoverCard.Trigger>
        <Button variant="ghost">@marina.souza</Button>
      </HoverCard.Trigger>
      <HoverCard.Content>
        <div style={{ display: 'flex', gap: 12 }}>
          <Avatar name="Marina Souza" />
          <div style={{ display: 'grid', gap: 8, justifyItems: 'start' }}>
            <strong>Marina Souza</strong>
            <span>Finance, Estrela Bakery. Joined March 2024.</span>
            <Badge dot tone="success">Available</Badge>
          </div>
        </div>
      </HoverCard.Content>
    </HoverCard>
  )
}
