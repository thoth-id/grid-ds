import { Button, KeyboardShortcuts } from '@thoth-dev/grid-ds'
import type { OpenHandle } from '@thoth-dev/grid-ds'
import { useRef } from 'react'

export default function OpenedFromCode() {
  const help = useRef<OpenHandle>(null)

  return (
    <>
      <Button variant="ghost" onClick={() => help.current?.open()}>Help</Button>
      <KeyboardShortcuts
        ref={help}
        groups={[
          { label: 'Editor', items: [{ label: 'Undo', keys: '⌘Z' }] }
        ]}
        hotkey={false}
        width={420}
      />
    </>
  )
}
