import { Command } from '@thoth-dev/grid-ds'
import type { CommandGroup } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const GROUPS: CommandGroup[] = [
  {
    items: [
      { icon: 'home', keywords: 'home start', label: 'Dashboard', shortcut: 'G D' },
      { icon: 'inbox', label: 'Orders', shortcut: 'G O' }
    ],
    label: 'Pages'
  },
  {
    items: [
      { icon: 'plus', label: 'New order', shortcut: 'N' },
      { disabled: true, icon: 'download', label: 'Export orders' }
    ],
    label: 'Actions'
  }
]

export default function InThePage() {
  const [last, setLast] = useState('nothing')

  return (
    <div style={{ maxWidth: 420, width: '100%' }}>
      <Command inline groups={GROUPS} onSelect={(item) => setLast(item.label)} />
      <p style={{ marginTop: 16 }}>Ran: {last}</p>
    </div>
  )
}
