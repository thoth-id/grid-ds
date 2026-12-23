import { Menu, menuContextProps } from '@thoth-dev/grid-ds'
import { useRef } from 'react'
import type { MenuHandle, MenuItem } from '@thoth-dev/grid-ds'

const ITEMS: MenuItem[] = [
  { label: 'Open' },
  { label: 'Rename' },
  { type: 'separator' },
  { label: 'Delete', tone: 'danger' }
]

export default function OnRightClick() {
  const menu = useRef<MenuHandle>(null)

  return (
    <>
      <div
        {...menuContextProps(menu)}
        style={{ border: '1px dashed var(--gds-line-strong)', padding: 32 }}
        tabIndex={0}
      >
        Right-click report.pdf
      </div>
      <Menu ref={menu}>
        <Menu.Content items={ITEMS} label="File actions" />
      </Menu>
    </>
  )
}
