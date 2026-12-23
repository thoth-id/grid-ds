import { Input } from '@thoth-dev/grid-ds'

const ROLES = [
  { value: 'admin', label: 'Admin' },
  { value: 'editor', label: 'Editor' },
  { value: 'viewer', label: 'Viewer' },
  { value: 'owner', label: 'Owner' }
]

export default function ErrorLockedAndDisabled() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 320 }}>
      <Input.MultiSelect label="Roles" options={ROLES} error="Pick a role." />
      <Input.MultiSelect
        label="Locked roles"
        options={ROLES}
        defaultValue={['admin', 'editor']}
        locked
      />
      <Input.MultiSelect
        label="Disabled roles"
        options={ROLES}
        defaultValue={['editor']}
        disabled
      />
    </div>
  )
}
