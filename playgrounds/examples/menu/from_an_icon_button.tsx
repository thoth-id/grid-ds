import { IconButton, Menu } from '@thoth-dev/grid-ds'
import type { MenuItem } from '@thoth-dev/grid-ds'

const ITEMS: MenuItem[] = [
  { icon: 'edit', label: 'Rename' },
  { icon: 'download', label: 'Download' }
]

export default function FromAnIconButton() {
  return (
    <Menu align="end">
      <Menu.Trigger>
        <IconButton aria-label="More actions" icon="more_vert" variant="ghost" />
      </Menu.Trigger>
      <Menu.Content items={ITEMS} />
    </Menu>
  )
}
