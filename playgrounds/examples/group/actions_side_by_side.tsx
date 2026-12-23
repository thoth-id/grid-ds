import { Button, Group } from '@thoth-dev/grid-ds'

export default function ActionsSideBySide() {
  return (
    <Group label="Week">
      <Button icon="arrow_back">Previous</Button>
      <Button>Today</Button>
      <Button>Next</Button>
    </Group>
  )
}
