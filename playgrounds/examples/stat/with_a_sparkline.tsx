import { Sparkline, Stat } from '@thoth-dev/grid-ds'

const ORDERS = [41, 44, 39, 47, 45, 48, 46, 50, 49, 52]

export default function WithASparkline() {
  return (
    <div style={{ maxWidth: 240, width: '100%' }}>
      <Stat
        caption="vs. last 30 days"
        delta="+3.1%"
        label="Orders"
        sparkline={<Sparkline data={ORDERS} label="Orders" />}
        trend="up"
        value="1,482"
      />
    </div>
  )
}
