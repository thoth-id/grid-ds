import { Button, Menu } from '@thoth-dev/grid-ds'
import type { MenuItem } from '@thoth-dev/grid-ds'

const ITEMS: MenuItem[] = [
  { icon: 'edit', label: 'Rename', shortcut: 'F2' },
  { icon: 'content_copy', label: 'Duplicate', shortcut: 'Ctrl+D' },
  { type: 'separator' },
  { icon: 'delete', label: 'Delete', tone: 'danger' }
]

export default function ActionsBehindAButton() {
  return (
    <Menu>
      <Menu.Trigger>
        <Button>Actions</Button>
      </Menu.Trigger>
      <Menu.Content items={ITEMS} />
    </Menu>
  )
}
