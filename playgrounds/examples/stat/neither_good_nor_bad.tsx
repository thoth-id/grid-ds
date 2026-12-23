import { Stat } from '@thoth-dev/grid-ds'

export default function NeitherGoodNorBad() {
  return (
    <div style={{ maxWidth: 240, width: '100%' }}>
      <Stat
        caption="vs. last month"
        delta="+3"
        label="Team members"
        tone="neutral"
        trend="up"
        value="24"
      />
    </div>
  )
}
