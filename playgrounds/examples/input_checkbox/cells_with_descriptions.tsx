import { Input } from '@thoth-dev/grid-ds'

const ADDONS = [
  { description: 'Daily copies, kept for 30 days.', label: 'Backups', value: 'backups' },
  { description: 'Who changed what, and when.', label: 'Audit log', value: 'audit' }
]

export default function CellsWithDescriptions() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 480 }}>
      <Input.Checkbox defaultValue={['backups']} label="Add-ons" layout="cells" options={ADDONS} />
    </div>
  )
}
