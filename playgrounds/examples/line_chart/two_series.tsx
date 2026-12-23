import { LineChart } from '@thoth-dev/grid-ds'

const THIS_MONTH = [
  { x: '2026-11-01', y: 212 },
  { x: '2026-11-02', y: 198 },
  { x: '2026-11-03', y: 240 },
  { x: '2026-11-04', y: 231 },
  { x: '2026-11-05', y: 260 },
  { x: '2026-11-06', y: 255 },
  { x: '2026-11-07', y: 281 },
  { x: '2026-11-08', y: 302 }
]

const LAST_MONTH = [
  { x: '2026-11-01', y: 180 },
  { x: '2026-11-02', y: 176 },
  { x: '2026-11-03', y: 201 },
  { x: '2026-11-04', y: 194 },
  { x: '2026-11-05', y: 215 },
  { x: '2026-11-06', y: 209 },
  { x: '2026-11-07', y: 226 },
  { x: '2026-11-08', y: 244 }
]

export default function TwoSeries() {
  return (
    <div style={{ width: '100%' }}>
      <LineChart
        label="Orders against the previous period"
        series={[
          { data: THIS_MONTH, name: 'This month' },
          { data: LAST_MONTH, name: 'Previous period' }
        ]}
      />
    </div>
  )
}
