import { BarChart } from '@thoth-dev/grid-ds'

export default function WithAGoal() {
  return (
    <div style={{ width: '100%' }}>
      <BarChart
        categories={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']}
        data={[184, 212, 198, 241, 269, 253]}
        label="Orders against the goal"
        name="Orders"
        thresholds={[{ label: 'Goal', tone: 'success', value: 250 }]}
      />
    </div>
  )
}
