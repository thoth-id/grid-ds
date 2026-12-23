import { Input } from '@thoth-dev/grid-ds'

export default function LabelHintAndError() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 320 }}>
      <Input label="Project name" />
      <Input label="Billing email" hint="Invoices go to this address." />
      <Input
        label="Workspace"
        hint="Replaced by the error."
        error="A workspace with this name already exists."
      />
    </div>
  )
}
