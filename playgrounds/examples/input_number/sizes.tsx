import { Input } from '@thoth-dev/grid-ds'

export default function Sizes() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Number aria-label="Small" defaultValue={1} size="sm" />
      <Input.Number aria-label="Medium" defaultValue={2} size="md" />
      <Input.Number aria-label="Large" defaultValue={3} size="lg" />
    </div>
  )
}
