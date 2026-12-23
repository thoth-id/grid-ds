import { NavigationMenu } from '@thoth-dev/grid-ds'
import type { NavigationItem } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const LINKS = ['Orders', 'Customers', 'Products', 'Payments', 'Reports', 'Settings']

export default function TwoColumns() {
  const [open, setOpen] = useState<string | null>(null)
  const items: NavigationItem[] = [
    {
      columns: 2,
      label: 'All pages',
      links: LINKS.map((label) => ({
        active: label === 'Orders',
        href: `/${label.toLowerCase()}`,
        label,
        onClick: (event) => {
          event.preventDefault()
          setOpen(null)
        }
      }))
    }
  ]

  return (
    <div style={{ height: 220, width: 500 }}>
      <NavigationMenu items={items} label="All pages" value={open} onValueChange={setOpen} />
    </div>
  )
}
