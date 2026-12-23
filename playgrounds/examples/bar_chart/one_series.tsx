import { BarChart } from '@thoth-dev/grid-ds'

export default function OneSeries() {
  return (
    <div style={{ width: '100%' }}>
      <BarChart
        categories={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']}
        data={[184, 212, 198, 241, 269, 253]}
        label="Orders per month"
        name="Orders"
      />
    </div>
  )
}
