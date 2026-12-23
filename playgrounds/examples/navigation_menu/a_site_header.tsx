import { NavigationMenu } from '@thoth-dev/grid-ds'
import type { NavigationItem } from '@thoth-dev/grid-ds'
import { useState } from 'react'
import type { MouseEvent } from 'react'

export default function ASiteHeader() {
  const [page, setPage] = useState('Home')
  const [open, setOpen] = useState<string | null>(null)
  const link = (label: string, href: string) => ({
    href,
    label,
    onClick: (event: MouseEvent) => {
      event.preventDefault()
      setPage(label)
      setOpen(null)
    }
  })
  const items: NavigationItem[] = [
    {
      label: 'Product',
      links: [
        { ...link('Orders', '/orders'), description: 'Track every sale', icon: 'inbox' },
        { ...link('Customers', '/customers'), description: 'Know who buys', icon: 'person' }
      ]
    },
    { label: 'Resources', links: [link('Docs', '/docs'), link('Changelog', '/changelog')] },
    link('Pricing', '/pricing')
  ]

  return (
    <div style={{ height: 260, width: '100%' }}>
      <NavigationMenu items={items} label="Site" value={open} onValueChange={setOpen} />
      <p style={{ marginTop: 16 }}>Page: {page}</p>
    </div>
  )
}
