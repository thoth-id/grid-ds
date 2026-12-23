import { Sortable } from '@thoth-dev/grid-ds'

const STEPS = [
  { id: 'changelog', label: 'Write the changelog' },
  { id: 'staging', label: 'Run migrations on staging' },
  { id: 'pricing', label: 'Update the pricing page' },
  { id: 'announce', label: 'Announce to customers' }
]

export default function ReorderAList() {
  return (
    <div style={{ maxWidth: 480, width: '100%' }}>
      <Sortable defaultItems={STEPS} label="Release steps" />
    </div>
  )
}
