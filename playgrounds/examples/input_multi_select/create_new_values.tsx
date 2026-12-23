import { Input } from '@thoth-dev/grid-ds'

const TAGS = [
  { value: 'bug', label: 'Bug' },
  { value: 'feature', label: 'Feature' },
  { value: 'docs', label: 'Docs' },
  { value: 'chore', label: 'Chore' }
]

export default function CreateNewValues() {
  return (
    <div style={{ width: 320 }}>
      <Input.MultiSelect
        label="Tags"
        options={TAGS}
        creatable
        placeholder="Type and press Enter"
      />
    </div>
  )
}
