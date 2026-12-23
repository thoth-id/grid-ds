import { Input } from '@thoth-dev/grid-ds'

const CHANNELS = [
  { label: 'Email', value: 'email' },
  { label: 'SMS', value: 'sms' },
  { disabled: true, label: 'Push', value: 'push' }
]

export default function AGroupOfOptions() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Checkbox defaultValue={['email']} label="Notify me by" options={CHANNELS} />
    </div>
  )
}
