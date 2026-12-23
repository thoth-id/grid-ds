import { Input } from '@thoth-dev/grid-ds'

export default function AQuantity() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Number defaultValue={2} label="Quantity" max={10} min={1} />
    </div>
  )
}
