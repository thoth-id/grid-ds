import { Input } from '@thoth-dev/grid-ds'

export default function LabelAndHint() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input defaultValue="Q4 report" hint="Shown on invoices." label="Project name" />
      <Input label="Slug" placeholder="q4-report" />
    </div>
  )
}
