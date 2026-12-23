import { Breadcrumb } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function FollowingAClick() {
  const [opened, setOpened] = useState('nothing')

  return (
    <div>
      <Breadcrumb
        items={[
          { href: '#Breadcrumb', label: 'Projects', onClick: () => setOpened('Projects') },
          { href: '#Breadcrumb', label: 'Q4 report', onClick: () => setOpened('Q4 report') },
          { label: 'Settings' }
        ]}
      />
      <p style={{ marginTop: 16 }}>Opened: {opened}</p>
    </div>
  )
}
