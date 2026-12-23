import { AppBar, Button } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function ABackButton() {
  const [isOpen, setOpen] = useState(false)

  return (
    <div style={{ border: '1px solid var(--gds-line)', height: 180, width: 360 }}>
      <AppBar title={isOpen ? 'Order 1042' : 'Orders'} onBack={isOpen ? () => setOpen(false) : undefined} />
      <div style={{ padding: 16 }}>
        {isOpen ? 'Paid with Pix.' : <Button onClick={() => setOpen(true)}>Open order 1042</Button>}
      </div>
    </div>
  )
}
