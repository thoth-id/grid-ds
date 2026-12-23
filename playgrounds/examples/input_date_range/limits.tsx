import { Input } from '@thoth-dev/grid-ds'

export default function Limits() {
  return (
    <div style={{ width: 320 }}>
      <Input.DateRange
        label="Stay"
        min="2026-12-10"
        max="2026-12-24"
        presets={false}
        defaultValue={{ start: '2026-12-14', end: '2026-12-18' }}
        hint="Between December 10 and 24."
      />
    </div>
  )
}
