import { Button, Tooltip } from '@thoth-dev/grid-ds'

export default function BelowTheControl() {
  return (
    <Tooltip content="Saved 2 minutes ago" side="bottom">
      <Button>Save</Button>
    </Tooltip>
  )
}
