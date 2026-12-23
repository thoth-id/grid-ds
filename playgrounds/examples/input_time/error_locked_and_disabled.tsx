import { Input } from '@thoth-dev/grid-ds'

export default function ErrorLockedAndDisabled() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 200 }}>
      <Input.Time label="Start" error="Pick a start time." />
      <Input.Time label="Opens at" defaultValue="08:00" locked />
      <Input.Time label="Closes at" defaultValue="18:00" disabled />
    </div>
  )
}
