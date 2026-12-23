import { Progress } from '@thoth-dev/grid-ds'

export default function QuotaTones() {
  return (
    <div style={{ display: 'grid', gap: 8, maxWidth: 360, width: '100%' }}>
      <span>Storage, 40%</span>
      <Progress label="Storage" tone="success" value={40} />
      <span>Seats, 82%</span>
      <Progress label="Seats" tone="warning" value={82} />
      <span>Emails, 96%</span>
      <Progress label="Emails" tone="danger" value={96} />
    </div>
  )
}
