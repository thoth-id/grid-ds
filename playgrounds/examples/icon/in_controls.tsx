import { Button, IconButton } from '@thoth-dev/grid-ds'

export default function InControls() {
  return (
    <div style={{ alignItems: 'center', display: 'flex', gap: 12 }}>
      <Button icon="download">Download</Button>
      <IconButton aria-label="Delete file" icon="delete" />
    </div>
  )
}
