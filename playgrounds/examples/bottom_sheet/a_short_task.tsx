import { BottomSheet, Button, Input } from '@thoth-dev/grid-ds'

const SORTS = [
  { label: 'Newest first', value: 'newest' },
  { label: 'Oldest first', value: 'oldest' },
  { label: 'By name', value: 'name' }
]

export default function AShortTask() {
  return (
    <BottomSheet padded>
      <BottomSheet.Trigger>
        <Button>Sort</Button>
      </BottomSheet.Trigger>
      <BottomSheet.Header>
        <BottomSheet.Title>Sort files</BottomSheet.Title>
      </BottomSheet.Header>
      <BottomSheet.Content>
        <Input.Radio aria-label="Order" defaultValue="newest" options={SORTS} />
      </BottomSheet.Content>
      <BottomSheet.Footer>
        {(close) => (
          <Button variant="primary" onClick={close}>Apply</Button>
        )}
      </BottomSheet.Footer>
    </BottomSheet>
  )
}
