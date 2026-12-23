import { Input } from '@thoth-dev/grid-ds'

export default function Units() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Number defaultValue={30} label="Timeout" min={0} step={5} suffix="seconds" />
    </div>
  )
}
