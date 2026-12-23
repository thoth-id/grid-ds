import { Input } from '@thoth-dev/grid-ds'

export default function LockedAndDisabled() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Switch defaultValue label="Locked" locked />
      <Input.Switch defaultValue disabled label="Disabled" />
    </div>
  )
}
