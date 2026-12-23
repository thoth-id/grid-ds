import { NavigationMenu } from '@thoth-dev/grid-ds'
import { useState } from 'react'
import type { MouseEvent } from 'react'

const stay = (event: MouseEvent) => event.preventDefault()

export default function Controlled() {
  const [open, setOpen] = useState<string | null>(null)
  const followDocs = (event: MouseEvent) => {
    stay(event)
    setOpen(null)
  }
  const items = [
    { href: '/pricing', label: 'Pricing', onClick: stay },
    { label: 'Help', links: [{ href: '/docs', label: 'Docs', onClick: followDocs }], value: 'help' }
  ]

  return (
    <div style={{ height: 180, width: 260 }}>
      <NavigationMenu items={items} value={open} onValueChange={setOpen} />
      <p style={{ marginTop: 16 }}>Open panel: {open ?? 'none'}</p>
    </div>
  )
}
