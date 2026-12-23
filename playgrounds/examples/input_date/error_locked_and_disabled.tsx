import { Input } from '@thoth-dev/grid-ds'

export default function ErrorLockedAndDisabled() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Date error="Pick a date." label="Due date" />
      <Input.Date defaultValue="2026-11-03" hint="Set by the contract." label="Signed on" locked />
      <Input.Date defaultValue="2026-05-20" disabled label="Archived on" />
    </div>
  )
}
