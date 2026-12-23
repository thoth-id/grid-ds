import { Input } from '@thoth-dev/grid-ds'

export default function PickAPeriod() {
  return (
    <div style={{ width: 320 }}>
      <Input.DateRange label="Report period" />
    </div>
  )
}
