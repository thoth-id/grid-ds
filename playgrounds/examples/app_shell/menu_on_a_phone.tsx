import { AppShell } from '@thoth-dev/grid-ds'

const ITEMS = [
  { active: true, icon: 'home', label: 'Dashboard' },
  { icon: 'inbox', label: 'Orders' }
]

export default function MenuOnAPhone() {
  return (
    <div style={{ border: '1px solid var(--gds-line)', maxWidth: 390, width: '100%' }}>
      {/* A real app keeps the default breakpoint. This one shows phone mode in any window. */}
      <AppShell breakpoint={100000} height={240} menuTitle="Acme" sections={[{ items: ITEMS }]}>
        <AppShell.Content>
          <div style={{ padding: 16 }}>The menu button opens the sidebar.</div>
        </AppShell.Content>
      </AppShell>
    </div>
  )
}
