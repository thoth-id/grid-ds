import { Input } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const PLANS = [
  { label: 'Free', value: 'free' },
  { label: 'Pro', value: 'pro' },
  { label: 'Team', value: 'team' },
  { label: 'Business', value: 'business' }
]

export default function ControlledValue() {
  const [plan, setPlan] = useState<string | null>('team')

  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Select label="Plan" options={PLANS} value={plan} onValueChange={setPlan} />
      <span>Chosen: {plan ?? 'none'}</span>
    </div>
  )
}
