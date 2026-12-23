import { ActionSheet, Button } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function ActionsOnAnOrder() {
  const [last, setLast] = useState('nothing')

  return (
    <div style={{ display: 'grid', gap: 8, justifyItems: 'center' }}>
      <ActionSheet
        actions={[
          { label: 'Share order', icon: 'share' },
          { label: 'Repeat order', icon: 'replay' },
          { label: 'Talk to support', icon: 'support_agent', disabled: true },
          { label: 'Cancel order', icon: 'delete', tone: 'danger' }
        ]}
        title="Order 4807"
        onSelect={(action) => setLast(action.label)}
      >
        <ActionSheet.Trigger>
          <Button>Order options</Button>
        </ActionSheet.Trigger>
      </ActionSheet>
      <span>Last action: {last}</span>
    </div>
  )
}
