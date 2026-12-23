import { BottomSheet, Button } from '@thoth-dev/grid-ds'

export default function SnapPoints() {
  return (
    <BottomSheet padded snapPoints={['40%', '85%']}>
      <BottomSheet.Trigger>
        <Button>Order details</Button>
      </BottomSheet.Trigger>
      <BottomSheet.Header>
        <BottomSheet.Title>Order 1042</BottomSheet.Title>
      </BottomSheet.Header>
      <BottomSheet.Content>
        Drag the handle up to see more, or down to close.
      </BottomSheet.Content>
    </BottomSheet>
  )
}
