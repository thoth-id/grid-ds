import { Button, InstallPrompt } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function AsABottomSheet() {
  const [isOpen, setOpen] = useState(false)

  return (
    <>
      <Button onClick={() => setOpen(true)}>Show the sheet</Button>
      {isOpen && (
        <InstallPrompt
          demo
          layout="sheet"
          platform="android"
          name="My Store"
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}
