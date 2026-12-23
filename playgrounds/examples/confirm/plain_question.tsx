import { Button, Confirm } from '@thoth-dev/grid-ds'

export default function PlainQuestion() {
  return (
    <Confirm
      description="Everyone in the team will be able to read it."
      title="Publish the report?"
    >
      <Confirm.Trigger>
        <Button>Publish</Button>
      </Confirm.Trigger>
    </Confirm>
  )
}
