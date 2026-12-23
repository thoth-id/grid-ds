import { Button, Confirm } from '@thoth-dev/grid-ds'
import { useRef } from 'react'
import type { OpenHandle } from '@thoth-dev/grid-ds'

export default function OpenedFromCode() {
  const confirm = useRef<OpenHandle>(null)

  return (
    <>
      <Button onClick={() => confirm.current?.open()}>Leave page</Button>
      <Confirm
        ref={confirm}
        actionLabel="Leave"
        cancelLabel="Keep editing"
        description="Your changes are not saved."
        title="Leave without saving?"
      />
    </>
  )
}
