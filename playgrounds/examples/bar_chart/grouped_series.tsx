import { BarChart } from '@thoth-dev/grid-ds'

export default function GroupedSeries() {
  return (
    <div style={{ width: '100%' }}>
      <BarChart
        categories={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']}
        label="Orders per month, two years"
        series={[
          { data: [184, 212, 198, 241, 269, 253], name: '2026' },
          { data: [150, 171, 180, 196, 224, 219], name: '2025' }
        ]}
      />
    </div>
  )
}
