import { Button, Confirm } from '@thoth-dev/grid-ds'

export default function DestructiveAction() {
  return (
    <Confirm
      actionLabel="Delete project"
      description="This removes Q4 report and its 12 files."
      destructive
      title="Delete project?"
    >
      <Confirm.Trigger>
        <Button tone="danger">Delete project</Button>
      </Confirm.Trigger>
    </Confirm>
  )
}
