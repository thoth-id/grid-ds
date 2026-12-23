import { Input } from '@thoth-dev/grid-ds'

export default function ASingleBox() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Checkbox defaultValue label="Email me the invoices" />
      <Input.Checkbox label="Accept the terms" />
    </div>
  )
}
