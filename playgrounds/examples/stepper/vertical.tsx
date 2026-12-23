import { Stepper } from '@thoth-dev/grid-ds'

const STEPS = [
  { description: 'Sent on 2 December', label: 'Order placed' },
  { description: 'Pix received', label: 'Payment' },
  { description: 'Leaves the warehouse today', label: 'Shipping' },
  { label: 'Delivered' }
]

export default function Vertical() {
  return (
    <div style={{ maxWidth: 280, width: '100%' }}>
      <Stepper current={2} label="Order" orientation="vertical" steps={STEPS} />
    </div>
  )
}
