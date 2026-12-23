import { Input } from '@thoth-dev/grid-ds'

const PRESETS = [
  { label: 'This sprint', value: { start: '2026-12-14', end: '2026-12-25' } },
  { label: 'Last sprint', value: { start: '2026-11-30', end: '2026-12-11' } }
]

export default function YourOwnPresets() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 320 }}>
      <Input.DateRange label="Sprint" presets={PRESETS} />
      <Input.DateRange label="Vacation" presets={false} />
    </div>
  )
}
