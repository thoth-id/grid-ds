import { Button, Stepper } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const STEPS = [
  { description: 'Name and email', label: 'Account' },
  { description: 'Pick a tier', label: 'Plan' },
  { description: 'Card or Pix', label: 'Payment' }
]

export default function AWizard() {
  const [current, setCurrent] = useState(1)

  return (
    <div style={{ maxWidth: 640, width: '100%' }}>
      <Stepper current={current} label="Checkout" steps={STEPS} onStepClick={setCurrent} />
      <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between', marginTop: 16 }}>
        <Button disabled={current === 0} onClick={() => setCurrent(current - 1)}>Back</Button>
        <Button variant="primary" onClick={() => setCurrent(Math.min(current + 1, 2))}>
          {current === 2 ? 'Place order' : 'Next'}
        </Button>
      </div>
    </div>
  )
}
