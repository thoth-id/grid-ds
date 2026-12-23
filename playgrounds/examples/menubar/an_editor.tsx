import { Menubar } from '@thoth-dev/grid-ds'
import type { MenubarMenu } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function AnEditor() {
  const [last, setLast] = useState('nothing')
  const item = (label: string, shortcut: string) => ({ label, shortcut, onSelect: () => setLast(label) })
  const menus: MenubarMenu[] = [
    {
      items: [item('New file', '⌘N'), item('Open', '⌘O'), { type: 'separator' }, item('Save', '⌘S')],
      label: 'File'
    },
    { items: [item('Undo', '⌘Z'), item('Redo', '⇧⌘Z')], label: 'Edit' },
    { items: [item('Zoom in', '⌘+'), item('Zoom out', '⌘-')], label: 'View' }
  ]

  return (
    <div>
      <Menubar label="Editor" menus={menus} />
      <p style={{ marginTop: 16 }}>Ran: {last}</p>
    </div>
  )
}
