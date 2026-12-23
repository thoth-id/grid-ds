import { Button, Confirm } from '@thoth-dev/grid-ds'

function archive() {
  return new Promise((resolve) => setTimeout(resolve, 1500))
}

export default function SlowAction() {
  return (
    <Confirm
      actionLabel="Archive"
      description="The project leaves the list of active projects."
      title="Archive project?"
      onAction={archive}
    >
      <Confirm.Trigger>
        <Button>Archive</Button>
      </Confirm.Trigger>
    </Confirm>
  )
}
