import { AppShell, IconButton, TabBar } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const TABS = [
  { icon: 'home', label: 'Home', value: 'home' },
  { icon: 'inbox', label: 'Orders', value: 'orders' },
  { icon: 'person', label: 'Account', value: 'account' }
]

export default function OnAPhone() {
  const [tab, setTab] = useState('home')

  return (
    <div style={{ border: '1px solid var(--gds-line)', maxWidth: 390, width: '100%' }}>
      {/* A real app keeps the default breakpoint. This one shows phone mode in any window. */}
      <AppShell breakpoint={100000} height={360} sections={[]}>
        <AppShell.Actions>
          <IconButton aria-label="Notifications" icon="notifications" variant="ghost" />
        </AppShell.Actions>
        <AppShell.Content>
          <div style={{ padding: 16 }}>Open tab: {tab}</div>
        </AppShell.Content>
        <AppShell.TabBar>
          <TabBar items={TABS} value={tab} onValueChange={setTab} />
        </AppShell.TabBar>
      </AppShell>
    </div>
  )
}
