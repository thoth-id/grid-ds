import { Input } from '@thoth-dev/grid-ds'

const PLANS = [
  { label: 'Free', value: 'free' },
  { label: 'Pro', value: 'pro' },
  { label: 'Team', value: 'team' },
  { label: 'Business', value: 'business' }
]

export default function AListOfPlans() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Select label="Plan" options={PLANS} placeholder="Choose a plan" />
    </div>
  )
}
