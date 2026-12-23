import { Input } from '@thoth-dev/grid-ds'

export default function Variations() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Email label="Email" placeholder="name@company.com" />
      <Input.Password defaultValue="secret123" label="Password" />
      <Input.Search label="Search" placeholder="Search invoices" />
      <Input.TextArea label="Notes" placeholder="Anything the team should know" />
    </div>
  )
}
