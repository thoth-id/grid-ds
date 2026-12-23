import { Input } from '@thoth-dev/grid-ds'

export default function ErrorsAndRequired() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input label="Client" placeholder="Cannot be empty" required />
      <Input
        defaultValue="Q4 report"
        error="A project with this name already exists."
        label="Project name"
      />
    </div>
  )
}
