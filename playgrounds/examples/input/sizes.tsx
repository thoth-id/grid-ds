import { Input } from '@thoth-dev/grid-ds'

export default function Sizes() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input aria-label="Small" defaultValue="Small" size="sm" />
      <Input aria-label="Medium" defaultValue="Medium" size="md" />
      <Input aria-label="Large" defaultValue="Large" size="lg" />
    </div>
  )
}
