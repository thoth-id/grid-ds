import { Input } from '@thoth-dev/grid-ds'

export default function PickATime() {
  return (
    <div style={{ width: 200 }}>
      <Input.Time label="Start" />
    </div>
  )
}
