import { Input } from '@thoth-dev/grid-ds'

export default function AOneOffMask() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Mask label="Birth date" mask="00/00/0000" placeholder="dd/mm/yyyy" />
      <Input.Mask label="Order code" mask="AA-000000" uppercase />
    </div>
  )
}
