import { Menubar } from '@thoth-dev/grid-ds'
import type { MenubarMenu } from '@thoth-dev/grid-ds'

const MENUS: MenubarMenu[] = [
  {
    items: [
      { label: 'Invoice', type: 'label' },
      { icon: 'download', label: 'Download' },
      { disabled: true, icon: 'mail', label: 'Send by email' },
      { type: 'separator' },
      { icon: 'delete', label: 'Delete', tone: 'danger' }
    ],
    label: 'File'
  },
  { items: [{ icon: 'edit', label: 'Rename' }], label: 'Edit' }
]

export default function IconsAndDangerItems() {
  return <Menubar label="Invoice" menus={MENUS} />
}
