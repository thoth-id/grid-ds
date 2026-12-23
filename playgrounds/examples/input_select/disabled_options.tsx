import { Input } from '@thoth-dev/grid-ds'

const PLANS = [
  { label: 'Free', value: 'free' },
  { label: 'Pro', value: 'pro' },
  { label: 'Team', value: 'team' },
  { label: 'Business', value: 'business' },
  { disabled: true, label: 'Enterprise', value: 'enterprise' }
]

export default function DisabledOptions() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Select defaultValue="pro" label="Plan" options={PLANS} />
    </div>
  )
}
