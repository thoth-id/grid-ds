import { Button } from '@thoth-dev/grid-ds'

export default function VariantsAndTones() {
  return (
    <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(3, max-content)' }}>
      <Button variant="primary">Primary</Button>
      <Button>Secondary</Button>
      <Button variant="ghost">Ghost</Button>
      <Button tone="danger" variant="primary">Delete</Button>
      <Button tone="danger">Delete</Button>
      <Button tone="danger" variant="ghost">Delete</Button>
    </div>
  )
}
