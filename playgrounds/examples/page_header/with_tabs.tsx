import { Button, PageHeader } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const TABS = [
  { label: 'General', value: 'general' },
  { count: 8, label: 'Members', value: 'members' },
  { label: 'Billing', value: 'billing' }
]

export default function WithTabs() {
  const [tab, setTab] = useState('general')

  return (
    <div style={{ width: '100%' }}>
      <PageHeader tabs={{ items: TABS, label: 'Workspace sections', value: tab, onValueChange: setTab }}>
        <PageHeader.Title>Workspace</PageHeader.Title>
        <PageHeader.Description>Name, members and billing for Acme Ltda.</PageHeader.Description>
        <PageHeader.Actions>
          <Button variant="primary">Save changes</Button>
        </PageHeader.Actions>
      </PageHeader>
      <p style={{ marginTop: 16, paddingInline: 24 }}>Open section: {tab}</p>
    </div>
  )
}
