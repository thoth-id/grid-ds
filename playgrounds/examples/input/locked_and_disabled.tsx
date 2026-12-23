import { Input } from '@thoth-dev/grid-ds'

export default function LockedAndDisabled() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input defaultValue="grid.app/p/42" hint="Select and copy it." label="Share link" locked />
      <Input defaultValue="Free" disabled label="Plan" />
    </div>
  )
}
