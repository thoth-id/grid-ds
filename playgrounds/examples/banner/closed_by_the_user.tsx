import { Banner, Button } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function ClosedByTheUser() {
  const [isClosed, setIsClosed] = useState(false)

  return (
    <div style={{ display: 'grid', justifyItems: 'center', width: '100%' }}>
      {isClosed
        ? (
          <Button onClick={() => setIsClosed(false)}>
            Show the banner again
          </Button>
        )
        : (
          <div style={{ width: '100%' }}>
            <Banner dismissible tone="info" onClose={() => setIsClosed(true)}>
              <Banner.Content>Reports by period are here.</Banner.Content>
            </Banner>
          </div>
        )}
    </div>
  )
}
