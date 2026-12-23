import { Button, HoverCard } from '@thoth-dev/grid-ds'

export default function AlignedToTheEnd() {
  return (
    <HoverCard align="end" openDelay={200} width={260}>
      <HoverCard.Trigger>
        <Button variant="ghost">Order PED-4821</Button>
      </HoverCard.Trigger>
      <HoverCard.Content>
        <div style={{ display: 'grid', gap: 8 }}>
          <strong>R$ 1.280,00</strong>
          <span>
            Paid on November 14 by Marina Souza. Delivery on November 21.
          </span>
        </div>
      </HoverCard.Content>
    </HoverCard>
  )
}
