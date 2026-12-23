import { SegmentedControl } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const VIEWS = [
  { label: 'List', value: 'list' },
  { label: 'Board', value: 'board' },
  { label: 'Calendar', value: 'calendar' }
]

export default function SwitchAView() {
  const [view, setView] = useState('list')

  return (
    <div style={{ display: 'grid', gap: 12, justifyItems: 'center' }}>
      <SegmentedControl items={VIEWS} label="View" value={view} onValueChange={setView} />
      <span>Showing the {view} view</span>
    </div>
  )
}
