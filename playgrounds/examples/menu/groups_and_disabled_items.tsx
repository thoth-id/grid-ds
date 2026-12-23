import { Button, Menu } from '@thoth-dev/grid-ds'
import type { MenuItem } from '@thoth-dev/grid-ds'

const ITEMS: MenuItem[] = [
  { label: 'Share', type: 'label' },
  { label: 'Copy link' },
  { label: 'Invite people' },
  { type: 'separator' },
  { label: 'Export', type: 'label' },
  { label: 'Export PDF' },
  { disabled: true, label: 'Export CSV' }
]

export default function GroupsAndDisabledItems() {
  return (
    <Menu>
      <Menu.Trigger>
        <Button>Share and export</Button>
      </Menu.Trigger>
      <Menu.Content items={ITEMS} />
    </Menu>
  )
}
