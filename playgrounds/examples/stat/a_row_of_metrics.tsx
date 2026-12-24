import { Group, Stat } from '@thoth-dev/grid-ds'

export default function ARowOfMetrics() {
  return (
    <div style={{ width: '100%' }}>
      <Group layout="grid" minWidth={160}>
        <Stat label="Revenue" value="R$ 248,310" />
        <Stat label="Orders" value="1,482" />
        <Stat label="Refund rate" value="2.3%" />
      </Group>
    </div>
  )
}
