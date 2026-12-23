import { Timeline } from '@thoth-dev/grid-ds'
import type { TimelineItem } from '@thoth-dev/grid-ds'

const HISTORY: TimelineItem[] = [
  {
    description: 'Left the distribution center in Campinas.',
    icon: 'local_shipping',
    status: 'current',
    time: '14 Nov, 08:42',
    title: 'Order on its way'
  },
  {
    description: 'Pix of R$ 1,280.00 received.',
    icon: 'check',
    status: 'success',
    time: '13 Nov, 16:05',
    title: 'Payment confirmed'
  },
  { icon: 'add', time: '13 Nov, 15:32', title: 'Order created' }
]

export default function OrderHistory() {
  return (
    <div style={{ maxWidth: 420, width: '100%' }}>
      <Timeline items={HISTORY} label="Order history" />
    </div>
  )
}
