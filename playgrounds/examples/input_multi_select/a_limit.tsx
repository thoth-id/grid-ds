import { Input } from '@thoth-dev/grid-ds'

const DAYS = [
  { value: 'mon', label: 'Monday' },
  { value: 'tue', label: 'Tuesday' },
  { value: 'wed', label: 'Wednesday' },
  { value: 'thu', label: 'Thursday' },
  { value: 'fri', label: 'Friday' }
]

export default function ALimit() {
  return (
    <div style={{ width: 320 }}>
      <Input.MultiSelect
        label="Office days"
        options={DAYS}
        max={2}
        defaultValue={['tue']}
        hint="Pick up to two."
      />
    </div>
  )
}
