import { Input } from '@thoth-dev/grid-ds'

const PLANS = [
  { label: 'Free', value: 'free' },
  { label: 'Pro', value: 'pro' },
  { label: 'Team', value: 'team' },
  { label: 'Business', value: 'business' }
]

export default function Sizes() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Select aria-label="Small" defaultValue="free" options={PLANS} size="sm" />
      <Input.Select aria-label="Medium" defaultValue="free" options={PLANS} size="md" />
      <Input.Select aria-label="Large" defaultValue="free" options={PLANS} size="lg" />
    </div>
  )
}
