import { IconButton, Popover } from '@thoth-dev/grid-ds'

export default function AlignedToTheEnd() {
  return (
    <Popover align="end" label="File details" width={220}>
      <Popover.Trigger>
        <IconButton aria-label="File details" icon="info" />
      </Popover.Trigger>
      <Popover.Content>Uploaded by Ana Souza on 3 March.</Popover.Content>
    </Popover>
  )
}
