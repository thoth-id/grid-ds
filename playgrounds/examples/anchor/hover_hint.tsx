import { Anchor, Button } from '@thoth-dev/grid-ds'

export default function HoverHint() {
  return (
    <Anchor align="center" mode="hover" side="top">
      <Anchor.Trigger>
        <Button icon="info" variant="ghost">Delivery fee</Button>
      </Anchor.Trigger>
      <Anchor.Content
        style={{
          width: 220,
          padding: 12,
          border: '1px solid var(--gds-line-strong)',
          background: 'var(--gds-bg)'
        }}
      >
        Free for orders over R$ 200,00 in São Paulo.
      </Anchor.Content>
    </Anchor>
  )
}
