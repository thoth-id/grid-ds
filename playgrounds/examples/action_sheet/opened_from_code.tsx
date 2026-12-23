import { ActionSheet, Button } from '@thoth-dev/grid-ds'
import type { OpenHandle } from '@thoth-dev/grid-ds'
import { useRef } from 'react'

export default function OpenedFromCode() {
  const sheet = useRef<OpenHandle>(null)

  return (
    <>
      <Button icon="share" onClick={() => sheet.current?.open()}>Share</Button>
      <ActionSheet
        ref={sheet}
        actions={[
          { label: 'Copy link', icon: 'content_copy' },
          { label: 'Send by email', icon: 'mail' }
        ]}
        title="Share report"
      />
    </>
  )
}
