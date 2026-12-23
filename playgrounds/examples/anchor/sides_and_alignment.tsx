import { Anchor, Button } from '@thoth-dev/grid-ds'

const box = {
  width: 160,
  padding: 12,
  border: '1px solid var(--gds-line-strong)',
  background: 'var(--gds-bg)'
}

export default function SidesAndAlignment() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      <Anchor side="right">
        <Anchor.Trigger>
          <Button>Opens to the right</Button>
        </Anchor.Trigger>
        <Anchor.Content label="To the right" role="dialog" style={box}>
          Lined up with the top of the trigger.
        </Anchor.Content>
      </Anchor>
      <Anchor align="end" offset={12} side="top">
        <Anchor.Trigger>
          <Button>Opens above</Button>
        </Anchor.Trigger>
        <Anchor.Content label="Above" role="dialog" style={box}>
          Lined up with the right edge, 12px away.
        </Anchor.Content>
      </Anchor>
    </div>
  )
}
