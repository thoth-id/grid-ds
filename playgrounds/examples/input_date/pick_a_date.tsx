import { Input } from '@thoth-dev/grid-ds'

export default function PickADate() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Date label="Due date" />
    </div>
  )
}
