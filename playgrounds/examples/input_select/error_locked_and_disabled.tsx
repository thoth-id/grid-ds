import { Input } from '@thoth-dev/grid-ds'

const PLANS = [
  { label: 'Free', value: 'free' },
  { label: 'Pro', value: 'pro' },
  { label: 'Team', value: 'team' },
  { label: 'Business', value: 'business' }
]

export default function ErrorLockedAndDisabled() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Select error="Pick a plan." label="Plan" options={PLANS} placeholder="Choose a plan" />
      <Input.Select
        defaultValue="pro"
        hint="Managed by your admin."
        label="Billing plan"
        locked
        options={PLANS}
      />
      <Input.Select defaultValue="free" disabled label="Old plan" options={PLANS} />
    </div>
  )
}
