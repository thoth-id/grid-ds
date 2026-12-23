import { Badge, Sortable } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const LINKS = [
  { id: 'wifi', label: 'Office Wi-Fi', inUse: true },
  { id: 'ethernet', label: 'Ethernet' },
  { id: 'hotspot', label: 'Mobile hotspot' },
  { id: 'satellite', label: 'Satellite link', locked: true },
  { id: 'offline', label: 'Offline mode', locked: true }
]

export default function APriorityList() {
  const [links, setLinks] = useState(LINKS)

  return (
    <div style={{ maxWidth: 480, width: '100%' }}>
      <Sortable
        handle
        items={links}
        label="Connection priority"
        locked={(link) => Boolean(link.locked)}
        renderItem={(link) => (
          <>
            <span className="gds-muted" style={{ width: 20 }}>
              {links.indexOf(link) + 1}
            </span>
            <span style={{ flex: 1 }}>{link.label}</span>
            {link.inUse && <Badge dot tone="success">In use</Badge>}
          </>
        )}
        onItemsChange={setLinks}
      />
    </div>
  )
}
