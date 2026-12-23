import { BottomSheet, Button } from '@thoth-dev/grid-ds'
import { useRef } from 'react'
import type { OpenHandle } from '@thoth-dev/grid-ds'

export default function OpenedFromCode() {
  const sheet = useRef<OpenHandle>(null)

  return (
    <>
      <Button onClick={() => sheet.current?.open()}>Show receipt</Button>
      <BottomSheet ref={sheet} padded>
        <BottomSheet.Header>
          <BottomSheet.Title>Receipt</BottomSheet.Title>
        </BottomSheet.Header>
        <BottomSheet.Content>Paid R$ 249,90 with Pix.</BottomSheet.Content>
      </BottomSheet>
    </>
  )
}
