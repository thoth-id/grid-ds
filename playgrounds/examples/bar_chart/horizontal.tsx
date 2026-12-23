import { BarChart } from '@thoth-dev/grid-ds'

export default function Horizontal() {
  return (
    <div style={{ width: '100%' }}>
      <BarChart
        categories={['Online store', 'Mobile app', 'Marketplace', 'WhatsApp', 'Physical store']}
        data={[420, 310, 180, 95, 60]}
        label="Orders by channel"
        name="Orders"
        orientation="horizontal"
      />
    </div>
  )
}
