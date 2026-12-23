import { Button, Group, Input } from '@thoth-dev/grid-ds'

export default function AFieldAndAButton() {
  return (
    <Group label="Search">
      <Input aria-label="Search invoices" placeholder="Search invoices" />
      <Button variant="primary">Search</Button>
    </Group>
  )
}
