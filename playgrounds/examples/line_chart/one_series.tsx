import { LineChart } from '@thoth-dev/grid-ds'

const ORDERS = [
  { x: '2026-11-01', y: 212 },
  { x: '2026-11-02', y: 198 },
  { x: '2026-11-03', y: 240 },
  { x: '2026-11-04', y: 231 },
  { x: '2026-11-05', y: 260 },
  { x: '2026-11-06', y: 255 },
  { x: '2026-11-07', y: 281 },
  { x: '2026-11-08', y: 302 }
]

export default function OneSeries() {
  return (
    <div style={{ width: '100%' }}>
      <LineChart
        label="Orders per day"
        series={[{ data: ORDERS, name: 'Orders' }]}
      />
    </div>
  )
}
