import { Button, Dialog, Input } from '@thoth-dev/grid-ds'
import { useRef } from 'react'
import type { OpenHandle } from '@thoth-dev/grid-ds'

export default function OpenedFromCode() {
  const dialog = useRef<OpenHandle>(null)

  return (
    <>
      <Button icon="edit" onClick={() => dialog.current?.open()}>Rename</Button>
      <Dialog ref={dialog}>
        <Dialog.Header>
          <Dialog.Title>Rename project</Dialog.Title>
        </Dialog.Header>
        <Dialog.Content>
          <Input defaultValue="Q4 report" label="Name" />
        </Dialog.Content>
        <Dialog.Footer>
          {(close) => (
            <Button variant="primary" onClick={close}>Save</Button>
          )}
        </Dialog.Footer>
      </Dialog>
    </>
  )
}
