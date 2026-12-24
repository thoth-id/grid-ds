import { Group, Stat } from '@thoth-dev/grid-ds'

export default function GoodAndBadDirections() {
  return (
    <div style={{ width: '100%' }}>
      <Group layout="grid" minWidth={160}>
        <Stat
          caption="vs. last 30 days"
          delta="+12.4%"
          label="Revenue"
          trend="up"
          value="R$ 248,310"
        />
        <Stat
          caption="vs. last 30 days"
          delta="+0.2 p.p."
          good="down"
          label="Refund rate"
          trend="up"
          value="2.3%"
        />
        <Stat
          caption="vs. last 30 days"
          delta="-0.4 day"
          good="down"
          label="Delivery time"
          trend="down"
          value="3.2 days"
        />
      </Group>
    </div>
  )
}
