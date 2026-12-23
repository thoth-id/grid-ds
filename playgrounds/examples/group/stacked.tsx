import { Button, Group } from '@thoth-dev/grid-ds'

export default function Stacked() {
  return (
    <Group label="Move" orientation="vertical">
      <Button icon="arrow_upward">Move up</Button>
      <Button icon="arrow_downward">Move down</Button>
    </Group>
  )
}
