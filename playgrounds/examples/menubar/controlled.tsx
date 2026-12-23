import { Menubar } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const MENUS = [
  { items: [{ label: 'New file' }], label: 'File', value: 'file' },
  { items: [{ label: 'Zoom in' }], label: 'View', value: 'view' }
]

export default function Controlled() {
  const [open, setOpen] = useState<string | null>(null)

  return (
    <div>
      <Menubar label="Editor" menus={MENUS} value={open} onValueChange={setOpen} />
      <p style={{ marginTop: 16 }}>Open menu: {open ?? 'none'}</p>
    </div>
  )
}
