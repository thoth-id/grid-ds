import { Timeline } from '@thoth-dev/grid-ds'

const ACTIVITY = [
  { time: '14 Nov, 09:10', title: 'Marina Souza changed the address' },
  { time: '13 Nov, 17:20', title: 'Bruno Lima added a note' },
  { time: '13 Nov, 15:32', title: 'Ana Souza created the order' }
]

export default function Compact() {
  return (
    <div style={{ maxWidth: 420, width: '100%' }}>
      <Timeline compact items={ACTIVITY} label="Recent activity" />
    </div>
  )
}
