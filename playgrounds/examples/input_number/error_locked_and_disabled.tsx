import { Input } from '@thoth-dev/grid-ds'

export default function ErrorLockedAndDisabled() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Number error="Pick at least one seat." label="Seats" min={1} />
      <Input.Number defaultValue={5} hint="Set by your plan." label="Projects" locked />
      <Input.Number defaultValue={3} disabled label="Retries" />
    </div>
  )
}
