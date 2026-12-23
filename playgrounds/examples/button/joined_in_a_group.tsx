import { Button, Group } from '@thoth-dev/grid-ds'

export default function JoinedInAGroup() {
  return (
    <Group label="Period">
      <Button>Day</Button>
      <Button>Week</Button>
      <Button>Month</Button>
    </Group>
  )
}
