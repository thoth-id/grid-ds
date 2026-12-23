import { LineChart } from '@thoth-dev/grid-ds'

const LATENCY = [212, 205, 230, 244, 238, 262, 301, 356, 342, 298, 276, 251]

const POINTS = LATENCY.map((y, hour) => ({ x: hour, y }))

function formatHour(value: number): string {
  const hour = String(Math.floor(value)).padStart(2, '0')
  const minute = String(Math.round((value % 1) * 60)).padStart(2, '0')

  return `${hour}:${minute}`
}

export default function NumbersOnTheXAxis() {
  return (
    <div style={{ width: '100%' }}>
      <LineChart
        axisFormat={(value) => `${value}`}
        format={(value) => `${value} ms`}
        label="p95 latency by hour"
        series={[{ data: POINTS, name: 'p95 latency' }]}
        xFormat={(hour) => formatHour(Number(hour))}
      />
    </div>
  )
}
