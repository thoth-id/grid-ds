import { Input } from '@thoth-dev/grid-ds'

const PEOPLE = [
  { value: 'ana', label: 'Ana Souza' },
  { value: 'joao', label: 'João Lima' },
  { value: 'maria', label: 'Maria Costa' },
  { value: 'pedro', label: 'Pedro Alves' }
]

export default function CustomEmptyText() {
  return (
    <div style={{ width: 320 }}>
      <Input.MultiSelect label="Reviewers" options={PEOPLE}>
        <Input.MultiSelect.Empty>Nobody by that name</Input.MultiSelect.Empty>
      </Input.MultiSelect>
    </div>
  )
}
