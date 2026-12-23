import { AppBar } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function TitleAndActions() {
  const [last, setLast] = useState('nothing')
  const actions = [
    { icon: 'search', label: 'Search', onClick: () => setLast('Search') },
    { icon: 'plus', label: 'New order', onClick: () => setLast('New order') }
  ] as const

  return (
    <div style={{ border: '1px solid var(--gds-line)', width: 360 }}>
      <AppBar actions={[...actions]} title="Orders" />
      <p style={{ height: 120, margin: 0, padding: 16 }}>Pressed: {last}</p>
    </div>
  )
}
