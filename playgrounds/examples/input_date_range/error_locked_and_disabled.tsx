import { Input } from '@thoth-dev/grid-ds'

const PERIOD = { start: '2026-12-01', end: '2026-12-18' }

export default function ErrorLockedAndDisabled() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 320 }}>
      <Input.DateRange label="Report period" error="Pick a period." />
      <Input.DateRange label="Closed month" defaultValue={PERIOD} locked />
      <Input.DateRange label="Old period" defaultValue={PERIOD} disabled />
    </div>
  )
}
