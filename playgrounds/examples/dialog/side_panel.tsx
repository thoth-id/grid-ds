import { Button, Dialog, Input } from '@thoth-dev/grid-ds'

export default function SidePanel() {
  return (
    <Dialog side="right">
      <Dialog.Trigger>
        <Button>Filters</Button>
      </Dialog.Trigger>
      <Dialog.Header>
        <Dialog.Title>Filters</Dialog.Title>
      </Dialog.Header>
      <Dialog.Content>
        <div style={{ display: 'grid', gap: 16 }}>
          <Input.Checkbox defaultValue label="Paid" />
          <Input.Checkbox label="Overdue" />
        </div>
      </Dialog.Content>
      <Dialog.Footer>
        {(close) => (
          <Button variant="primary" onClick={close}>Apply</Button>
        )}
      </Dialog.Footer>
    </Dialog>
  )
}
