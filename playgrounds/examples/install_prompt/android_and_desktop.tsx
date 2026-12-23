import { Button, InstallPrompt } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function AndroidAndDesktop() {
  const [isClosed, setClosed] = useState(false)

  return (
    <div style={{ maxWidth: 390, width: '100%' }}>
      {isClosed ? (
        <Button onClick={() => setClosed(false)}>Show it again</Button>
      ) : (
        <InstallPrompt demo platform="android" name="My Store" onClose={() => setClosed(true)} />
      )}
    </div>
  )
}
