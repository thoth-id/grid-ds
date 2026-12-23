import { Input } from '@thoth-dev/grid-ds'

export default function Limits() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Date
        defaultValue="2026-12-18"
        hint="Between 10 and 24 December."
        label="Delivery"
        max="2026-12-24"
        min="2026-12-10"
      />
    </div>
  )
}
