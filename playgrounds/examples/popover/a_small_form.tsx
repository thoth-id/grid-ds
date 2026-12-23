import { Button, Input, Popover } from '@thoth-dev/grid-ds'

export default function ASmallForm() {
  return (
    <Popover label="Rename file">
      <Popover.Trigger>
        <Button>Rename</Button>
      </Popover.Trigger>
      <Popover.Content>
        <Input defaultValue="report.pdf" label="Name" />
      </Popover.Content>
    </Popover>
  )
}
