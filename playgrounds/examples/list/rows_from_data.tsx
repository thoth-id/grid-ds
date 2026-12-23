import { List } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function RowsFromData() {
  const [opened, setOpened] = useState('nothing')

  return (
    <div style={{ maxWidth: 480, width: '100%' }}>
      <List
        items={[
          { chevron: true, icon: 'settings', title: 'Settings', onClick: () => setOpened('Settings') },
          {
            chevron: true,
            description: '3 unread',
            icon: 'notifications',
            title: 'Notifications',
            onClick: () => setOpened('Notifications')
          },
          { chevron: true, icon: 'help', title: 'Help', onClick: () => setOpened('Help') }
        ]}
        label="Account"
      />
      <p style={{ marginTop: 16 }}>Opened: {opened}</p>
    </div>
  )
}
