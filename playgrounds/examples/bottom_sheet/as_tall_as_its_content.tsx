import { BottomSheet, Button } from '@thoth-dev/grid-ds'

export default function AsTallAsItsContent() {
  return (
    <BottomSheet padded snapPoints={['auto']}>
      <BottomSheet.Trigger>
        <Button>Delivery</Button>
      </BottomSheet.Trigger>
      <BottomSheet.Header>
        <BottomSheet.Title>Delivery</BottomSheet.Title>
      </BottomSheet.Header>
      <BottomSheet.Content>
        Rua das Flores, 120, Curitiba. Arrives on Friday.
      </BottomSheet.Content>
    </BottomSheet>
  )
}
