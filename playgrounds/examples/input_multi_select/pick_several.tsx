import { Input } from '@thoth-dev/grid-ds'

const TEAMS = [
  { value: 'design', label: 'Design' },
  { value: 'engineering', label: 'Engineering' },
  { value: 'finance', label: 'Finance' },
  { value: 'legal', label: 'Legal' },
  { value: 'support', label: 'Support' }
]

export default function PickSeveral() {
  return (
    <div style={{ width: 320 }}>
      <Input.MultiSelect
        label="Teams"
        options={TEAMS}
        defaultValue={['design']}
        placeholder="Add a team"
      />
    </div>
  )
}
