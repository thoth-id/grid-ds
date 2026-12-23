import { Input } from '@thoth-dev/grid-ds'

export default function LockedAndDisabled() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Checkbox defaultValue label="Locked" locked />
      <Input.Checkbox defaultValue disabled label="Disabled" />
    </div>
  )
}
